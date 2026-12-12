const { test, expect } = require("@playwright/test");
const { runCase, BASE_URL } = require("./helpers.cjs");

test("TC-102 Thêm sản phẩm vào giỏ hàng", async () => {
  const result = await runCase("TC-102", async (page, shot) => {
    await page.goto(BASE_URL + "/");
    await page.waitForTimeout(1500);
    await page.getByRole("link", { name: /Stoneware mug/ }).click();
    await expect(page.getByRole("heading", { name: "Stoneware mug" })).toBeVisible();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.waitForTimeout(1500);
    const cartLink = page.getByRole("link", { name: /^Cart, / });
    const label = await cartLink.getAttribute("aria-label");
    const docTitle = await page.title();
    await cartLink.click();
    await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
    await page.waitForTimeout(1500);
    const lines = page.getByRole("list", { name: "Cart items" }).getByRole("listitem");
    const count = await lines.count();
    const text = count ? (await lines.first().innerText()).replace(/\s+/g, " ") : "";
    const linePrice = count ? (await lines.first().locator(".line-price").innerText()).trim() : "";
    await shot();
    const ok = label === "Cart, 1 item" && count === 1 && /Stoneware mug/.test(text) && linePrice === "$24.00";
    return { ok, notes: "After Add to cart the header link reads \"" + label + "\" (expected \"Cart, 1 item\"). The browser tab title is \"" + docTitle + "\". The cart has " + count + " line(s) (expected 1): \"" + text + "\"; line price " + linePrice + " (expected $24.00)." };
  });
  expect(result.status, result.notes).toBe("passed");
});
