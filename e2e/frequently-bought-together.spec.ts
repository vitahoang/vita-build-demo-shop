import { expect, test } from "@playwright/test";

test("a product with suggestions shows them and they can be added to the cart", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  const section = page.getByRole("region", { name: "Frequently bought together" });
  await expect(section).toBeVisible();

  const items = section.getByRole("listitem");
  await expect(items).toHaveCount(3);
  await expect(items.first().getByRole("heading", { name: "Linen napkins" })).toBeVisible();
  await expect(items.first().getByText("$18.00", { exact: true })).toBeVisible();
  await expect(items.first().getByTestId("suggestion-art")).toBeVisible();
  await expect(section.getByRole("heading", { name: "Stoneware mug" })).toHaveCount(0);

  await section.getByRole("button", { name: "Add Linen napkins to cart" }).click();
  await expect(page.getByRole("link", { name: "Cart, 1 item" })).toBeVisible();

  await page.getByRole("link", { name: "Cart, 1 item" }).click();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Linen napkins" })).toBeVisible();
});

test("a product without suggestions hides the section", async ({ page }) => {
  await page.goto("/products/cotton-throw");
  await expect(page.getByRole("heading", { name: "Cotton throw" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Frequently bought together" })).toHaveCount(0);
  await expect(page.getByText("Frequently bought together")).toHaveCount(0);
});
