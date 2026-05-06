import { expect, test, type Page } from "@playwright/test";

// Mirror of EndingId — we don't import to keep this driver decoupled from app code.
type EndingId =
  | "sacred_nod"
  | "legendary_son_in_law"
  | "quietly_successful"
  | "irish_goodbye"
  | "exile"
  | "dairy_catastrophe"
  | "irreparable_damage";

/** Click through the intro screen so the main game UI mounts. */
async function startGame(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /accept the invitation/i }).click();
  // Wait for the HUD to appear (proves we're on the game screen, not the intro).
  await expect(page.getByText(/Energy/i).first()).toBeVisible();
}

/** Force the game into the `ended` state with a chosen ending. Bypasses play. */
async function forceEnding(page: Page, endingId: EndingId) {
  await page.evaluate((id) => {
    const store = (window as unknown as {
      __gameStore?: {
        getState: () => {
          endGame: (id: string) => void;
          addMessage: (m: { role: string; text: string }) => string;
        };
      };
    }).__gameStore;
    if (!store) throw new Error("__gameStore not exposed; check NODE_ENV gate");
    store.getState().endGame(id);
  }, endingId);
}

test.describe("EndingScreen renders for every ending", () => {
  const cases: Array<{
    id: EndingId;
    title: string;
    awardsTickets: boolean;
  }> = [
    { id: "sacred_nod", title: "THE SACRED NOD", awardsTickets: true },
    {
      id: "legendary_son_in_law",
      title: "LEGENDARY SON-IN-LAW",
      awardsTickets: true,
    },
    {
      id: "quietly_successful",
      title: "QUIETLY SUCCESSFUL",
      awardsTickets: true,
    },
    { id: "irish_goodbye", title: "THE IRISH GOODBYE", awardsTickets: false },
    { id: "exile", title: "THE LONG WAY HOME", awardsTickets: false },
    {
      id: "dairy_catastrophe",
      title: "THE FEAST RECOILS",
      awardsTickets: false,
    },
    {
      id: "irreparable_damage",
      title: "IRREPARABLY DAMAGED",
      awardsTickets: false,
    },
  ];

  for (const c of cases) {
    test(`${c.id} renders title, epilogue, and ${
      c.awardsTickets ? "DOES" : "does NOT"
    } award tickets`, async ({ page }) => {
      await startGame(page);
      await forceEnding(page, c.id);

      // Title visible immediately on the epilogue card
      await expect(page.getByText(c.title)).toBeVisible();

      // Roll-credits button to advance
      const rollCredits = page.getByRole("button", { name: /roll credits/i });
      await expect(rollCredits).toBeVisible();
      await rollCredits.click();

      if (c.awardsTickets) {
        // Skip the auto-scroll if a skip button is offered
        const skip = page.getByRole("button", { name: /skip/i });
        if (await skip.isVisible().catch(() => false)) {
          await skip.click();
        }
        // Operation Mincemeat ticket card must appear
        await expect(page.getByText(/OPERATION/i)).toBeVisible();
        await expect(page.getByText(/MINCEMEAT/i)).toBeVisible();
        await expect(page.getByText(/happy birthday, Tim/i)).toBeVisible();
      } else {
        // Wait long enough for the credits scroll to either finish or get skipped
        await page.waitForTimeout(1500);
        // No tickets ever shown
        await expect(page.getByText(/OPERATION/i)).toHaveCount(0);
        await expect(page.getByText(/MINCEMEAT/i)).toHaveCount(0);
      }

      // Play Again button is present at the end
      await expect(
        page.getByRole("button", { name: /play again/i }),
      ).toBeVisible();
    });
  }
});

test.describe("Play Again resets state", () => {
  test("clicking Play Again from an ending returns to the intro", async ({
    page,
  }) => {
    await startGame(page);
    await forceEnding(page, "irreparable_damage");

    await page.getByRole("button", { name: /roll credits/i }).click();
    // wait briefly for credits sequence
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: /play again/i }).click();

    // Back at the intro
    await expect(
      page.getByRole("button", { name: /accept the invitation/i }),
    ).toBeVisible();
  });
});

test.describe("Full playthrough (DM mocked, dice rigged for success)", () => {
  test("five chapters complete and an ending screen renders", async ({
    page,
  }) => {
    // Always succeed — Math.random ≈ 0.99 gives raw d20 ~ 20 most of the time
    await page.addInitScript(() => {
      Math.random = () => 0.99;
    });

    // Mock the DM stream so we don't burn API tokens or wait on the network.
    await page.route("**/api/dm", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "text/plain; charset=utf-8",
        body:
          "The room exhales. Phil makes a sound that might be approval. Megan hands you something soft.",
      });
    });

    await startGame(page);

    // 5 chapters × 3 beats each = 15 player actions to reach gameComplete.
    const input = page.getByPlaceholder(/what does Tim do/i);
    const act = page.getByRole("button", { name: /act/i });

    for (let i = 0; i < 18; i++) {
      // bail if we've already ended
      const ended = await page
        .getByRole("button", { name: /roll credits/i })
        .isVisible()
        .catch(() => false);
      if (ended) break;

      await input.fill(`I act gracefully on beat ${i + 1}.`);
      await act.click();
      // Wait for the input to clear (proves the action submitted)
      await expect(input).toHaveValue("", { timeout: 15000 });
      // Tiny pause so the director can pick the next beat
      await page.waitForTimeout(200);
    }

    // We should have landed on an ending screen.
    await expect(
      page.getByRole("button", { name: /roll credits/i }),
    ).toBeVisible({ timeout: 30000 });

    // Pull the ending id back from the store and assert it's one of the success tier.
    const endingId = await page.evaluate(() => {
      const s = (window as unknown as {
        __gameStore?: {
          getState: () => { endingId: string | null };
        };
      }).__gameStore;
      return s?.getState().endingId ?? null;
    });
    expect(endingId).not.toBeNull();
    // With rigged success, we should hit a top-tier ending — sacred_nod, legendary_son_in_law, or quietly_successful.
    expect([
      "sacred_nod",
      "legendary_son_in_law",
      "quietly_successful",
    ]).toContain(endingId);
  });
});
