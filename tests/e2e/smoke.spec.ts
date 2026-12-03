import { expect, test } from "@playwright/test";

test("root route renders Sabi heading", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Sabi" })
  ).toBeVisible();
});
