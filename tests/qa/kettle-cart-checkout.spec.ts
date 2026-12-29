// QA run of plan qa/test-plans/kettle-cart-checkout.md (TC-101..TC-104).
// Usage: BASE_URL=https://vita-build-demo-shop.vercel.app npx playwright test tests/qa
import { test, expect, chromium } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { startEvidence } = require("./evidence.cjs");

const BASE = process.env.BASE_URL || "https://vita-build-demo-shop.vercel.app";
const OUT = process.env.QA_EVIDENCE_DIR || "/mnt/session/outputs";
fs.mkdirSync(OUT, { recursive: true });

// Runs one case in its own slow, recorded browser. body returns the observed facts; a failed expect marks the case failed.
async function runCase(id: string, body: (page: import("@playwright/test").Page, shot: () => Promise<void>) => Promise<void>) {
  const stem = id.toLowerCase();
  const browser = await chromium.launch({ slowMo: 500 });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 720 }, recordVideo: { dir: path.join("/tmp", "qa-video-" + stem), size: { width: 1280, height: 720 } } });
  const ev = await startEvidence(context, id);
  const page = await context.newPage();
  const shot = async () => { await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, stem + ".png"), fullPage: true }); };
  let status: "passed" | "failed" | "blocked" = "passed";
  let error: unknown;
  try {
    await body(page, shot);
  } catch (e) {
    status = "failed";
    error = e;
    await page.screenshot({ path: path.join(OUT, stem + ".png"), fullPage: true }).catch(() => {});
  }
  const files = await ev.finish(status);
  const video = page.video();
  await context.close();
  if (status !== "passed" && video) await video.saveAs(path.join(OUT, stem + ".webm"));
  await browser.close();
  console.log("RESULT " + id + " " + status + " " + files.join(","));
  if (error) throw error;
}

test("TC-101 Xem danh sách sản phẩm", async () => {
  await runCase("TC-101", async (page, shot) => {
    await page.goto(BASE + "/");
    await page.waitForTimeout(1500);
    const products = page.getByRole("list", { name: "Products" }).getByRole("listitem");
    const n = await products.count();
    const rows: string[] = [];
    for (const p of await products.all()) rows.push((await p.getByRole("heading").innerText()) + " " + (await p.getByText(/^\$\d+\.\d{2}$/).innerText()));
    console.log("TC-101 products", n, rows.join(" | "));
    await shot();
    expect(n).toBe(6);
    for (const r of rows) expect(r).toMatch(/\S+.*\$\d+\.\d{2}$/);
  });
});

test("TC-102 Thêm sản phẩm vào giỏ hàng", async () => {
  await runCase("TC-102", async (page, shot) => {
    await page.goto(BASE + "/");
    await page.getByRole("link", { name: /Stoneware mug/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Stoneware mug" })).toBeVisible();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    const cartLink = page.getByRole("link", { name: "Cart, 1 item" });
    await expect(cartLink).toBeVisible();
    console.log("TC-102 document title:", await page.title(), "| header cart link:", await cartLink.getAttribute("aria-label"));
    await cartLink.click();
    await page.waitForTimeout(1500);
    const lines = page.getByRole("list", { name: "Cart items" }).getByRole("listitem");
    const count = await lines.count();
    const name = await lines.first().getByRole("link").innerText();
    const price = await lines.first().locator(".line-price").innerText();
    console.log("TC-102 cart h1:", await page.getByRole("heading", { level: 1 }).innerText(), "| lines:", count, "| name:", name, "| price:", price, "| header:", await page.getByRole("link", { name: /^Cart,/ }).getAttribute("aria-label"));
    await shot();
    expect(count).toBe(1);
    expect(name).toBe("Stoneware mug");
    expect(price).toBe("$24.00");
    await expect(page.getByRole("link", { name: "Cart, 1 item" })).toBeVisible();
  });
});

test("TC-103 Đổi số lượng trong giỏ hàng từ 1 lên 3", async () => {
  await runCase("TC-103", async (page, shot) => {
    await page.goto(BASE + "/products/stoneware-mug");
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.getByRole("link", { name: "Cart, 1 item" }).click();
    await page.waitForTimeout(1500);
    const increase = page.getByRole("button", { name: "Increase Stoneware mug quantity" });
    await increase.click();
    await increase.click();
    const qty = page.getByRole("spinbutton", { name: "Stoneware mug quantity" });
    await expect(qty).toHaveValue("3");
    const linePrice = await page.locator(".line-price").innerText();
    const total = await page.locator(".cart-summary strong").innerText();
    console.log("TC-103 qty:", await qty.inputValue(), "| line price:", linePrice, "| total:", total);
    await shot();
    expect(linePrice).toBe("$72.00");
    expect(total).toBe("$72.00");
  });
});

test("TC-104 Thanh toán giả", async () => {
  await runCase("TC-104", async (page, shot) => {
    await page.goto(BASE + "/products/stoneware-mug");
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.getByRole("link", { name: "Cart, 1 item" }).click();
    await page.getByRole("link", { name: "Checkout" }).click();
    await page.waitForTimeout(1500);
    await page.getByRole("textbox", { name: "Email" }).fill("shopper@example.com");
    const sent: string[] = [];
    page.on("request", (r) => { if (r.method() !== "GET" && r.method() !== "HEAD") sent.push(r.method() + " " + r.url()); });
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
    const note = await page.getByText(/no payment was taken/i).innerText();
    console.log("TC-104 heading: Order placed | note:", note, "| non-GET requests:", JSON.stringify(sent));
    await shot();
    expect(sent).toEqual([]);
  });
});
