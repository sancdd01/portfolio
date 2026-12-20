import { test, expect } from "@playwright/test";

// Collect uncaught page errors so a broken bundle fails the test.
function trackErrors(page) {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.describe("v1 (current site)", () => {
  test("root still renders the current portfolio", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Check Out my Projects" })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

for (const path of ["/v2/", "/#/v2"]) {
  test.describe(`v2 at ${path}`, () => {
    test("renders the hero and intro panel", async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: /Derrick\s*Sanchez/ })).toBeVisible();
      await expect(page.getByText("Built with intention")).toBeAttached();
      await expect(page.locator("canvas").first()).toBeAttached();
      await page.screenshot({ path: test.info().outputPath("hero.png") });
      expect(errors).toEqual([]);
    });
  });
}
