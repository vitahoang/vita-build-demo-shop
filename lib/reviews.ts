export type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string; // ISO day, YYYY-MM-DD
};

export type ReviewInput = {
  rating: number | null;
  name: string;
  comment: string;
};

export type ReviewErrors = { rating?: string; name?: string };

export type ReviewValidation =
  | { ok: true; value: { rating: number; name: string; comment: string } }
  | { ok: false; errors: ReviewErrors };

export const MAX_NAME_LENGTH = 60;
export const MAX_COMMENT_LENGTH = 500;

const isRating = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 5;

/** Average star rating rounded to one decimal; 0 when there are no reviews. */
export function averageRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((total, r) => total + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

export function validateReview(input: ReviewInput): ReviewValidation {
  const errors: ReviewErrors = {};
  const name = input.name.trim();
  const comment = input.comment.trim();
  if (!isRating(input.rating)) errors.rating = "Please select a star rating.";
  if (!name) errors.name = "Please enter your name.";
  else if (name.length > MAX_NAME_LENGTH)
    errors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { rating: input.rating as number, name, comment } };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function createReview(
  value: { rating: number; name: string; comment: string },
  now: Date,
  id: string = crypto.randomUUID(),
): Review {
  return {
    id,
    ...value,
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
  };
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2025-03-09" -> "9 Mar 2025". Fixed format so server and browser render the same. */
export function formatReviewDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return iso;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

const isReview = (x: unknown): x is Review => {
  if (typeof x !== "object" || x === null) return false;
  const r = x as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.name === "string" &&
    r.name.trim() !== "" &&
    isRating(r.rating) &&
    typeof r.comment === "string" &&
    typeof r.date === "string"
  );
};

/** Reads reviews saved in the browser; anything unexpected is ignored. */
export function parseStoredReviews(raw: string | null): Review[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isReview) : [];
  } catch {
    return [];
  }
}

/** Saved reviews were appended in order, so show the newest first, then the sample ones. */
export function combineReviews(sample: Review[], stored: Review[]): Review[] {
  return [...stored].reverse().concat(sample);
}
