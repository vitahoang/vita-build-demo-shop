import { expect, test } from "@playwright/test";

test("a product shows its sample reviews and the average rating", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  const section = page.getByRole("region", { name: "Customer reviews" });
  await expect(section.getByTestId("average-rating")).toHaveText("4.3");
  await expect(section.getByTestId("review-count")).toHaveText("3 reviews");
  const items = section.getByRole("list", { name: "Reviews" }).getByRole("listitem");
  await expect(items).toHaveCount(3);
  await expect(items.first()).toContainText("Linh");
  await expect(items.first()).toContainText("5 out of 5 stars");
  await expect(items.first()).toContainText("12 Mar 2025");
});

test("a product without reviews says so", async ({ page }) => {
  await page.goto("/products/cotton-throw");
  const section = page.getByRole("region", { name: "Customer reviews" });
  await expect(section.getByText("No reviews yet")).toBeVisible();
  await expect(section.getByTestId("average-rating")).toHaveCount(0);
});

test("submitting with nothing filled in shows clear errors and adds nothing", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(page.getByText("Please select a star rating.")).toBeVisible();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByTestId("review-count")).toHaveText("3 reviews");
});

test("a rating without a name is rejected", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  await page.getByRole("radio", { name: "5 stars" }).check();
  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Please select a star rating.")).toHaveCount(0);
});

test("a valid review is added, the average updates and it survives a reload", async ({ page }) => {
  await page.goto("/products/cotton-throw");
  await page.getByRole("radio", { name: "4 stars" }).check();
  await page.getByRole("textbox", { name: "Name" }).fill("Mai");
  await page.getByRole("textbox", { name: "Review (optional)" }).fill("Soft and warm.");
  await page.getByRole("button", { name: "Submit review" }).click();

  const section = page.getByRole("region", { name: "Customer reviews" });
  await expect(page.getByRole("status").filter({ hasText: "Thanks for your review." })).toBeVisible();
  await expect(section.getByText("No reviews yet")).toHaveCount(0);
  await expect(section.getByTestId("average-rating")).toHaveText("4.0");
  await expect(section.getByTestId("review-count")).toHaveText("1 review");
  await expect(section.getByRole("listitem").first()).toContainText("Mai");
  await expect(section.getByRole("listitem").first()).toContainText("Soft and warm.");

  await page.reload();
  await expect(section.getByTestId("review-count")).toHaveText("1 review");
  await expect(section.getByRole("listitem").first()).toContainText("Mai");
});

test("a new review is combined with the sample reviews in the average", async ({ page }) => {
  await page.goto("/products/stoneware-mug");
  await page.getByRole("radio", { name: "1 star" }).check();
  await page.getByRole("textbox", { name: "Name" }).fill("Tester");
  await page.getByRole("button", { name: "Submit review" }).click();
  // (5 + 4 + 4 + 1) / 4 = 3.5
  await expect(page.getByTestId("average-rating")).toHaveText("3.5");
  await expect(page.getByTestId("review-count")).toHaveText("4 reviews");
});
