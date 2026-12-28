import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.BASE_URL });

test("TC-102 Thêm sản phẩm vào giỏ hàng", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Stoneware mug/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Stoneware mug" })).toBeVisible();
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();

  const cartLink = page.getByRole("link", { name: "Cart, 1 item" });
  await expect(cartLink).toBeVisible();
  await cartLink.click();

  const lines = page.getByRole("list", { name: "Cart items" }).getByRole("listitem");
  await expect(lines).toHaveCount(1);
  await expect(lines.getByRole("link", { name: "Stoneware mug" })).toBeVisible();
  await expect(lines.locator(".line-price")).toHaveText("$24.00");
});
