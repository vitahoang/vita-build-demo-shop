import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.BASE_URL });

// Fails while the planted cart-total bug is in place (known_issue in qa/test-cases/TC-103.md).
test("TC-103 Đổi số lượng trong giỏ hàng từ 1 lên 3", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await page.getByRole("link", { name: "Cart, 1 item" }).click();

  const increase = page.getByRole("button", { name: "Increase Stoneware mug quantity" });
  await increase.click();
  await increase.click();
  await expect(page.getByRole("spinbutton", { name: "Stoneware mug quantity" })).toHaveValue("3");

  await expect(page.locator(".line-price")).toHaveText("$72.00");
  await expect(page.locator(".cart-summary strong")).toHaveText("$72.00");
});
