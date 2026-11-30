import { describe, expect, it } from "vitest";
import {
  averageRating,
  combineReviews,
  createReview,
  formatReviewDate,
  parseStoredReviews,
  validateReview,
  type Review,
} from "./reviews";
import { getProduct, products } from "./products";

const review = (rating: number, extra: Partial<Review> = {}): Review => ({
  id: `r-${rating}`,
  name: "Sam",
  rating,
  comment: "Nice.",
  date: "2025-01-15",
  ...extra,
});

describe("averageRating", () => {
  it("is 0 when there are no reviews", () => {
    expect(averageRating([])).toBe(0);
  });

  it("returns the rating of a single review", () => {
    expect(averageRating([review(4)])).toBe(4);
  });

  it("averages several ratings", () => {
    expect(averageRating([review(5), review(4), review(3)])).toBe(4);
  });

  it("rounds to one decimal place", () => {
    expect(averageRating([review(5), review(4), review(4)])).toBe(4.3);
    expect(averageRating([review(5), review(5), review(4)])).toBe(4.7);
    expect(averageRating([review(1), review(2)])).toBe(1.5);
  });
});

describe("validateReview", () => {
  it("accepts a rating and a name", () => {
    expect(validateReview({ rating: 5, name: "Ana", comment: "" })).toEqual({
      ok: true,
      value: { rating: 5, name: "Ana", comment: "" },
    });
  });

  it("trims the name and the comment", () => {
    expect(
      validateReview({ rating: 3, name: "  Ana  ", comment: "  Good  " }),
    ).toEqual({ ok: true, value: { rating: 3, name: "Ana", comment: "Good" } });
  });

  it("requires a star rating", () => {
    const result = validateReview({ rating: null, name: "Ana", comment: "" });
    expect(result).toEqual({
      ok: false,
      errors: { rating: "Please select a star rating." },
    });
  });

  it("rejects ratings outside 1 to 5 or not whole numbers", () => {
    for (const rating of [0, 6, 2.5, Number.NaN]) {
      const result = validateReview({ rating, name: "Ana", comment: "" });
      expect(result.ok).toBe(false);
    }
  });

  it("requires a name, and a blank name does not count", () => {
    for (const name of ["", "   "]) {
      const result = validateReview({ rating: 4, name, comment: "" });
      expect(result).toEqual({
        ok: false,
        errors: { name: "Please enter your name." },
      });
    }
  });

  it("reports both problems at once", () => {
    const result = validateReview({ rating: null, name: "", comment: "" });
    expect(result).toEqual({
      ok: false,
      errors: {
        rating: "Please select a star rating.",
        name: "Please enter your name.",
      },
    });
  });
});

describe("createReview", () => {
  it("builds a review dated from the given day", () => {
    const created = createReview(
      { rating: 5, name: "Ana", comment: "Lovely" },
      new Date(2025, 2, 9, 10, 30),
      "abc",
    );
    expect(created).toEqual({
      id: "abc",
      name: "Ana",
      rating: 5,
      comment: "Lovely",
      date: "2025-03-09",
    });
  });
});

describe("formatReviewDate", () => {
  it("formats an ISO date for display", () => {
    expect(formatReviewDate("2025-03-09")).toBe("9 Mar 2025");
    expect(formatReviewDate("2024-12-31")).toBe("31 Dec 2024");
  });

  it("returns the input when it is not a date", () => {
    expect(formatReviewDate("soon")).toBe("soon");
  });
});

describe("parseStoredReviews", () => {
  it("returns an empty list for missing or broken data", () => {
    expect(parseStoredReviews(null)).toEqual([]);
    expect(parseStoredReviews("{not json")).toEqual([]);
    expect(parseStoredReviews('{"a":1}')).toEqual([]);
  });

  it("keeps valid reviews and drops malformed ones", () => {
    const good = review(4);
    const raw = JSON.stringify([good, { id: "x", rating: 9 }, null, "text"]);
    expect(parseStoredReviews(raw)).toEqual([good]);
  });
});

describe("combineReviews", () => {
  it("lists newest saved reviews first, then the sample reviews", () => {
    const sample = [review(5, { id: "s1" })];
    const stored = [review(2, { id: "a" }), review(3, { id: "b" })];
    expect(combineReviews(sample, stored).map((r) => r.id)).toEqual([
      "b",
      "a",
      "s1",
    ]);
  });
});

describe("sample review data", () => {
  it("gives the first products sample reviews with valid ratings", () => {
    const mug = getProduct("stoneware-mug");
    expect(mug?.reviews?.length).toBeGreaterThan(0);
    for (const p of products)
      for (const r of p.reviews ?? []) {
        expect(validateReview({ ...r, comment: r.comment }).ok).toBe(true);
        expect(formatReviewDate(r.date)).not.toBe(r.date);
      }
  });

  it("leaves at least one product without reviews", () => {
    expect(getProduct("cotton-throw")?.reviews ?? []).toEqual([]);
  });
});
