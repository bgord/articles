import { test as base, expect, type Locator } from "@playwright/test";
import { e2eCoverageFixture } from "../../bgord-scripts/e2e-coverage-fixture";

export const test = base.extend<{
  pageErrors: void;
  coverage: void;
  swipe: (locator: Locator, delta: { x?: number; y?: number; duration?: number }) => Promise<void>;
}>({
  permissions: async ({ browserName }, use) => {
    await use(
      { chromium: ["clipboard-read", "clipboard-write"], firefox: [], webkit: ["clipboard-read"] }[
        browserName
      ],
    );
  },
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);

    page.goto = async (url, options) => {
      const response = await goto(url, options);

      await expect
        .poll(
          async () => {
            if (page.url().includes("/public/")) return true;

            return (await page.locator("main[data-hydrated]").count()) > 0;
          },
          { intervals: [10] },
        )
        .toBe(true);

      return response;
    };

    await use(page);
  },
  swipe: async ({ page }, use) => {
    const cdp = await page.context().newCDPSession(page);

    await use(async (locator, delta) => {
      const box = await locator.boundingBox();

      if (!box) throw new Error("Swipe target is not visible");

      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;

      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });

      const steps = Math.round((delta.duration ?? 300) / 16);

      for (let step = 1; step <= steps; step++) {
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: x + ((delta.x ?? 0) * step) / steps, y: y + ((delta.y ?? 0) * step) / steps }],
        });
      }

      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    });
  },
  pageErrors: [
    async ({ page }, use) => {
      await use();

      const errors = await page.pageErrors({ filter: "all" });

      expect(
        errors
          .map((error) => error.message)
          .filter((message) => !message.startsWith("Transition was skipped")),
      ).toEqual([]);
    },
    { auto: true },
  ],
  coverage: [e2eCoverageFixture, { auto: true }],
});

export { expect };
