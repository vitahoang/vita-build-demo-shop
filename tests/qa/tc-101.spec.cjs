const { test, expect } = require("@playwright/test");
const { runCase, BASE_URL } = require("./helpers.cjs");

test("TC-101 Xem danh sách sản phẩm", async () => {
  const result = await runCase("TC-101", async (page, shot) => {
    await page.goto(BASE_URL + "/");
    await page.waitForTimeout(1500);
    const items = page.getByRole("list", { name: "Products" }).getByRole("listitem");
    await expect(items.first()).toBeVisible();
    const n = await items.count();
    const rows = [];
    for (let i = 0; i < n; i++) {
      const it = items.nth(i);
      rows.push({ name: (await it.getByRole("heading").innerText()).trim(), price: (await it.getByText(/^\$\d+\.\d{2}$/).innerText()).trim() });
    }
    await shot();
    const complete = rows.every((r) => r.name && /^\$\d+\.\d{2}$/.test(r.price));
    const ok = n === 6 && complete;
    return { ok, notes: "The list shows " + n + " products (expected 6): " + rows.map((r) => r.name + " " + r.price).join(", ") + ". Each has a name and a price: " + complete + "." };
  });
  expect(result.status, result.notes).toBe("passed");
});
