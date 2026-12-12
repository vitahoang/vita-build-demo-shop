const { test, expect } = require("@playwright/test");
const { runCase, BASE_URL } = require("./helpers.cjs");

test("TC-103 Đổi số lượng trong giỏ hàng từ 1 lên 3", async () => {
  const result = await runCase("TC-103", async (page, shot) => {
    await page.goto(BASE_URL + "/");
    await page.waitForTimeout(1500);
    await page.getByRole("link", { name: /Stoneware mug/ }).click();
    await expect(page.getByRole("heading", { name: "Stoneware mug" })).toBeVisible();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.getByRole("link", { name: /^Cart, / }).click();
    await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
    await page.waitForTimeout(1500);
    const inc = page.getByRole("button", { name: "Increase Stoneware mug quantity" });
    await inc.click();
    await inc.click();
    const qtyBox = page.getByRole("spinbutton", { name: "Stoneware mug quantity" });
    await expect(qtyBox).toHaveValue("3");
    await page.waitForTimeout(1500);
    const line = page.getByRole("list", { name: "Cart items" }).getByRole("listitem").first();
    const linePrice = (await line.locator(".line-price").innerText()).trim();
    const total = (await page.locator(".cart-summary strong").innerText()).trim();
    const header = await page.getByRole("link", { name: /^Cart, / }).getAttribute("aria-label");
    await shot();
    const ok = linePrice === "$72.00" && total === "$72.00";
    return { ok, notes: "Quantity is 3 (header: \"" + header + "\"). Line price is " + linePrice + " (expected $72.00). Total is " + total + " (expected $72.00)." };
  });
  expect(result.status, result.notes).toBe("passed");
});
