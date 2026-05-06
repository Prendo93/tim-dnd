import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { buildSystemPrompt, buildUserMessage, trimLog } from "@/lib/dm-prompt";
import { ENCOUNTERS } from "@/lib/encounters";
import type { ChatMessage, GameState, StatId } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Frozen across requests so the prompt-caching prefix matches.
// Build once at module load — the runtime is nodejs so the module persists.
const SYSTEM_PROMPT = buildSystemPrompt();

type RequestBody = {
  state: GameState;
  encounterId: string;
  playerAction: string;
  diceOutcome?: { success: boolean; skill: StatId; critical?: "success" | "failure" | null };
  log: ChatMessage[];
};

export async function POST(req: NextRequest) {
  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    return new Response("invalid json body", { status: 400 });
  }

  const encounter = ENCOUNTERS[body.encounterId];
  if (!encounter) {
    return new Response(`unknown encounter ${body.encounterId}`, { status: 400 });
  }

  const userMessage = buildUserMessage({
    state: body.state,
    encounter,
    playerAction: body.playerAction,
    diceOutcome: body.diceOutcome,
    recentLog: trimLog(body.log ?? [], 8),
  });

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const claudeStream = client.messages.stream({
          model: MODEL,
          max_tokens: 1024,
          system: [
            {
              type: "text",
              text: SYSTEM_PROMPT,
              cache_control: { type: "ephemeral" },
            },
          ],
          messages: [{ role: "user", content: userMessage }],
        });

        claudeStream.on("text", (delta) => {
          controller.enqueue(encoder.encode(delta));
        });

        await claudeStream.finalMessage();
        controller.close();
      } catch (err) {
        const message =
          err instanceof Anthropic.APIError
            ? `[dm error ${err.status}]`
            : "[dm error]";
        controller.enqueue(encoder.encode(message));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
