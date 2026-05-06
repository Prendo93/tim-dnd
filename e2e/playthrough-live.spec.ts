import { expect, test } from "@playwright/test";

/**
 * LIVE end-to-end test against the real Claude Haiku DM.
 *
 * Does NOT mock /api/dm — every player action hits Anthropic for real, so
 * this test costs a small number of tokens and takes longer than the mocked
 * playthrough. With prompt caching the system prompt is paid for once and
 * read cheaply on subsequent beats.
 *
 * Math.random is still rigged so we deterministically reach a success-tier
 * ending; that's a property of the dice engine, not the LLM.
 */

test.setTimeout(8 * 60 * 1000); // 8 minutes — covers slow streams + 18 beats

test.describe("LIVE playthrough — real DM", () => {
  test("plays through all five chapters and lands on a success ending", async ({
    page,
  }) => {
    // Rig the dice for success so the run is deterministic.
    await page.addInitScript(() => {
      Math.random = () => 0.99;
    });

    // Capture any /api/dm errors for diagnosis if the test fails.
    const dmFailures: string[] = [];
    page.on("response", async (resp) => {
      if (resp.url().endsWith("/api/dm") && !resp.ok()) {
        dmFailures.push(`${resp.status()} ${resp.url()}`);
      }
    });

    await page.goto("/");
    await page
      .getByRole("button", { name: /accept the invitation/i })
      .click();

    // Wait for the game UI to mount.
    await expect(page.getByText(/Energy/i).first()).toBeVisible();

    const input = page.getByPlaceholder(/what does Tim do/i);
    const act = page.getByRole("button", { name: /act/i });

    // Authored actions per beat — gives the DM something concrete to narrate
    // and keeps prose grounded in the world. Loops past the end if needed.
    const actions = [
      "I greet Megan with a warm hug and ask after the garden.",
      "I accept tea, request it just-strong-enough, and offer to make Phil's too.",
      "I throw the tennis ball for Tully and quietly compliment Phil's tomatoes.",
      "I shoulder a bucket and start on the row Phil pointed at, no chat.",
      "I match Phil's silence, then ask his opinion on a single tree.",
      "I match Jesse's wordplay with one good pun, then redirect to the trees.",
      "I take a small portion of pasta, praise it sincerely, and pace myself.",
      "I quietly slip Daniela two Lactese pills and a sympathetic look.",
      "I decline seconds with a compliment and an offer to do the dishes.",
      "I deflect Phil's remark with a kind question about Kerikeri weather.",
      "I disarm Prendo with a technical question about flight ceilings.",
      "I stand beside Caitlin physically and say nothing political.",
      "I make sandwiches for everyone, ask preferences first, and serve Megan first.",
      "I defuse the morning by suggesting a family walk before anyone speaks.",
      "I give Megan a small sentimental gift I packed just for this.",
      "I help carry bags to the car while quietly thanking Phil for the weekend.",
      "I make a final round of tea before we leave.",
      "I wave goodbye and tell Megan I'll call her on Tuesday.",
    ];

    const rollCredits = page.getByRole("button", { name: /roll credits/i });
    // CSS locator for "textarea, but not disabled". Used as a positive signal
    // that the previous turn's stream completed AND the game is still playing.
    const inputReady = page.locator(
      "textarea.pixel-input:not([disabled])",
    );

    /** Race: stream finished OR game ended. Either is a valid stopping point. */
    async function waitForReadyOrEnd(timeoutMs = 90_000) {
      await Promise.race([
        inputReady.first().waitFor({ state: "visible", timeout: timeoutMs }),
        rollCredits.waitFor({ state: "visible", timeout: timeoutMs }),
      ]);
    }

    for (let i = 0; i < actions.length; i++) {
      if (await rollCredits.isVisible().catch(() => false)) break;

      await waitForReadyOrEnd();
      if (await rollCredits.isVisible().catch(() => false)) break;

      await input.fill(actions[i]);
      await act.click();
      await expect(input).toHaveValue("", { timeout: 10000 });

      // Wait for either streaming to complete (input re-enabled) or the game to end.
      // The final action that triggers gameComplete keeps the textarea disabled forever
      // because status flips from "playing" to "ended" with no enabled window in between.
      await waitForReadyOrEnd();

      await page.waitForTimeout(150);
    }

    if (dmFailures.length > 0) {
      throw new Error(
        `One or more /api/dm calls failed:\n${dmFailures.join("\n")}`,
      );
    }

    // Ending screen present.
    await expect(
      page.getByRole("button", { name: /roll credits/i }),
    ).toBeVisible({ timeout: 60000 });

    // Read the resolved ending id from the store and assert it's success tier.
    const endingId = await page.evaluate(() => {
      const s = (window as unknown as {
        __gameStore?: { getState: () => { endingId: string | null } };
      }).__gameStore;
      return s?.getState().endingId ?? null;
    });

    expect(
      ["sacred_nod", "legendary_son_in_law", "quietly_successful"],
      `expected a success-tier ending, got ${endingId}`,
    ).toContain(endingId);

    // Read at least a couple of DM messages back so we can prove the LLM produced real prose.
    const dmText = await page.evaluate(() => {
      const s = (window as unknown as {
        __gameStore?: {
          getState: () => {
            log: { role: string; text: string }[];
          };
        };
      }).__gameStore;
      const log = s?.getState().log ?? [];
      return log
        .filter((m) => m.role === "dm")
        .map((m) => m.text)
        .filter((t) => t.length > 0);
    });

    // Minimum quality bar: at least 5 DM beats, average length > 80 chars.
    expect(dmText.length).toBeGreaterThanOrEqual(5);
    const avg =
      dmText.reduce((s, t) => s + t.length, 0) / Math.max(1, dmText.length);
    expect(avg).toBeGreaterThan(80);

    // Surface the actual ending + a sample DM beat in the test log so the human
    // running this can confirm the prose looks right.
    console.log(`\n[live-playthrough] ending: ${endingId}`);
    console.log(
      `[live-playthrough] sample DM beat (${dmText.at(-1)?.length} chars):\n${dmText.at(-1)}\n`,
    );
  });
});
