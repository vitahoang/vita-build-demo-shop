import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.BASE_URL });

test("TC-101 Xem danh sách sản phẩm", async ({ page }) => {
  await page.goto("/");

  const products = page.getByRole("list", { name: "Products" }).getByRole("listitem");
  await expect(products).toHaveCount(6);
  for (const product of await products.all()) {
    await expect(product.getByRole("heading")).toHaveText(/\S/);
    await expect(product.getByText(/^\$\d+\.\d{2}$/)).toBeVisible();
  }
});
