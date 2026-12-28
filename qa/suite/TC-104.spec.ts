import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.BASE_URL });

test("TC-104 Thanh toán giả", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await page.getByRole("link", { name: "Cart, 1 item" }).click();
  await page.getByRole("link", { name: "Checkout" }).click();
  await page.getByRole("textbox", { name: "Email" }).fill("shopper@example.com");

  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" && request.method() !== "HEAD") sent.push(`${request.method()} ${request.url()}`);
  });
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
  await expect(page.getByText(/no payment was taken/i)).toBeVisible();
  expect(sent, "requests that could carry a payment").toEqual([]);
});
