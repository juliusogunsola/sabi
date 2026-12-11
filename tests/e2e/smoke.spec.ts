import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("S1 landing page shows headline, nav and sign-up actions", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Sabi — Course answers with real APA sources");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Course answers with real APA sources",
    })
  ).toBeVisible();
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const label of ["Pricing", "Testimonials", "About", "FAQ"]) {
    await expect(nav.getByRole("link", { name: label })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toHaveCount(2);
});

test("S1 landing page has no accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
