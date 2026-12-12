const { test, expect } = require("@playwright/test");
const { runCase, BASE_URL } = require("./helpers.cjs");

test("TC-104 Thanh toán giả", async () => {
  const result = await runCase("TC-104", async (page, shot) => {
    await page.goto(BASE_URL + "/");
    await page.waitForTimeout(1500);
    await page.getByRole("link", { name: /Stoneware mug/ }).click();
    await expect(page.getByRole("heading", { name: "Stoneware mug" })).toBeVisible();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.getByRole("link", { name: /^Cart, / }).click();
    await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
    await page.waitForTimeout(1500);
    await page.getByRole("link", { name: "Checkout" }).click();
    await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
    await page.waitForTimeout(1500);
    const posts = [];
    page.on("request", (r) => { if (r.method() !== "GET" && r.method() !== "HEAD") posts.push(r.method() + " " + r.url()); });
    await page.getByRole("textbox", { name: "Email" }).fill("shopper@example.com");
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
    await page.waitForTimeout(1500);
    const body = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    await shot();
    const ok = /no payment was taken/i.test(body) && posts.length === 0;
    return { ok, notes: "The page shows the heading \"Order placed\" and the text \"" + body + "\". Non-GET requests sent after Place order: " + posts.length + (posts.length ? " (" + posts.join(", ") + ")" : "") + ". The page only claims no payment was taken; this run cannot see a payment system behind it." };
  });
  expect(result.status, result.notes).toBe("passed");
});
