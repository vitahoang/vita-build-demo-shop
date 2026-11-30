import { expect, test, type Page } from "@playwright/test";

const list = (page: Page) => page.getByRole("list", { name: "Products" });
const names = (page: Page) => list(page).getByRole("heading", { level: 3 }).allTextContents();

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows all products and the controls by default", async ({ page }) => {
  await expect(list(page).getByRole("listitem")).toHaveCount(6);
  await expect(page.getByRole("searchbox", { name: "Search products" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Category" })).toHaveValue("all");
  await expect(page.getByRole("combobox", { name: "Sort by" })).toHaveValue("default");
  await expect(page.getByText("No products found")).toBeHidden();
});

test("searches by name without caring about letter case", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search products" });
  await search.fill("sToNeWaRe");
  await expect(list(page).getByRole("listitem")).toHaveCount(1);
  await expect(list(page).getByRole("link", { name: /Stoneware mug/ })).toBeVisible();
  await search.fill("OAK");
  expect(await names(page)).toEqual(["Oak serving board"]);
});

test("filters by category", async ({ page }) => {
  await page.getByRole("combobox", { name: "Category" }).selectOption("Drinkware");
  expect((await names(page)).sort()).toEqual(["Glass carafe", "Stoneware mug"]);
  await page.getByRole("combobox", { name: "Category" }).selectOption("all");
  await expect(list(page).getByRole("listitem")).toHaveCount(6);
});

test("sorts by price, low to high and high to low", async ({ page }) => {
  const sort = page.getByRole("combobox", { name: "Sort by" });
  await sort.selectOption("price-asc");
  expect(await names(page)).toEqual([
    "Taper candles",
    "Linen napkins",
    "Stoneware mug",
    "Glass carafe",
    "Oak serving board",
    "Cotton throw",
  ]);
  await sort.selectOption("price-desc");
  expect(await names(page)).toEqual([
    "Cotton throw",
    "Oak serving board",
    "Glass carafe",
    "Stoneware mug",
    "Linen napkins",
    "Taper candles",
  ]);
});

test("combines search, category and sort", async ({ page }) => {
  await page.getByRole("searchbox", { name: "Search products" }).fill("a");
  await page.getByRole("combobox", { name: "Category" }).selectOption("Drinkware");
  await page.getByRole("combobox", { name: "Sort by" }).selectOption("price-desc");
  expect(await names(page)).toEqual(["Glass carafe", "Stoneware mug"]);
  await page.getByRole("combobox", { name: "Sort by" }).selectOption("price-asc");
  expect(await names(page)).toEqual(["Stoneware mug", "Glass carafe"]);
});

test("shows a clear message when nothing matches, and can be reset", async ({ page }) => {
  await page.getByRole("searchbox", { name: "Search products" }).fill("teapot");
  await expect(page.getByText("No products found")).toBeVisible();
  await expect(list(page).getByRole("listitem")).toHaveCount(0);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("No products found")).toBeHidden();
  await expect(list(page).getByRole("listitem")).toHaveCount(6);
  await expect(page.getByRole("searchbox", { name: "Search products" })).toHaveValue("");
});

test("shows the message when the search does not fit the chosen category", async ({ page }) => {
  await page.getByRole("searchbox", { name: "Search products" }).fill("mug");
  await page.getByRole("combobox", { name: "Category" }).selectOption("Textiles");
  await expect(page.getByText("No products found")).toBeVisible();
});

test("a filtered product can still be opened", async ({ page }) => {
  await page.getByRole("searchbox", { name: "Search products" }).fill("carafe");
  await list(page).getByRole("link", { name: /Glass carafe/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Glass carafe" })).toBeVisible();
});
