import { expect, test } from "@playwright/test";

// Sample stock levels (lib/products.ts):
// stoneware-mug 12 (plenty), linen-napkins 4 (low), glass-carafe 0 (out),
// taper-candles 5 (low, boundary), oak-board 20 (plenty), cotton-throw 1 (low).

function card(page: import("@playwright/test").Page, name: RegExp) {
  return page
    .getByRole("list", { name: "Products" })
    .getByRole("listitem")
    .filter({ hasText: name });
}

test("the list shows the right stock status for every level", async ({ page }) => {
  await page.goto("/");
  await expect(card(page, /Stoneware mug/).getByText("In stock", { exact: true })).toBeVisible();
  await expect(card(page, /Linen napkins/).getByText("Only 4 left", { exact: true })).toBeVisible();
  await expect(card(page, /Taper candles/).getByText("Only 5 left", { exact: true })).toBeVisible();
  await expect(card(page, /Cotton throw/).getByText("Only 1 left", { exact: true })).toBeVisible();
  await expect(card(page, /Glass carafe/).getByText("Out of stock", { exact: true })).toBeVisible();
});

test("the detail page shows the stock status and enables Add to cart when in stock", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  await expect(page.getByText("In stock", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeEnabled();

  await page.goto("/products/linen-napkins");
  await expect(page.getByText("Only 4 left", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeEnabled();
});

test("an out-of-stock product cannot be added to the cart", async ({ page }) => {
  await page.goto("/products/glass-carafe");
  await expect(page.getByText("Out of stock", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeDisabled();
  await expect(page.getByRole("link", { name: "Cart, 0 items" })).toBeVisible();
});

test("the cart quantity cannot go past the stock", async ({ page }) => {
  await page.goto("/products/cotton-throw");
  await expect(page.getByText("Only 1 left", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Add to cart" }).click();
  // Everything in stock is now in the cart.
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeDisabled();

  await page.goto("/cart");
  const increase = page.getByRole("button", { name: "Increase Cotton throw quantity" });
  await expect(increase).toBeDisabled();
  await expect(page.getByText("Only 1 in stock", { exact: true })).toBeVisible();
  await expect(page.getByRole("spinbutton", { name: "Cotton throw quantity" })).toHaveValue("1");
});

test("typing a quantity above the stock is capped at the stock", async ({ page }) => {
  await page.goto("/products/linen-napkins");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.goto("/cart");
  const qty = page.getByRole("spinbutton", { name: "Linen napkins quantity" });
  await qty.fill("99");
  await expect(qty).toHaveValue("4");
  await expect(page.getByRole("button", { name: "Increase Linen napkins quantity" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Decrease Linen napkins quantity" })).toBeEnabled();
});

test("plenty of stock lets the quantity go up to the stock", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.goto("/cart");
  const increase = page.getByRole("button", { name: "Increase Stoneware mug quantity" });
  for (let i = 0; i < 11; i++) await increase.click();
  await expect(page.getByRole("spinbutton", { name: "Stoneware mug quantity" })).toHaveValue("12");
  await expect(increase).toBeDisabled();
});
