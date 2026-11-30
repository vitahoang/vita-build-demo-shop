"use client";
import { useEffect, useState } from "react";
import {
  MAX_COMMENT_LENGTH,
  MAX_NAME_LENGTH,
  averageRating,
  combineReviews,
  createReview,
  formatReviewDate,
  parseStoredReviews,
  validateReview,
  type Review,
  type ReviewErrors,
} from "@/lib/reviews";

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
const storageKey = (id: string) => `kettle-reviews:${id}`;

export function Reviews({
  productId,
  sampleReviews,
}: {
  productId: string;
  sampleReviews: Review[];
}) {
  const [stored, setStored] = useState<Review[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Read saved reviews after mount so server and first client render match.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStored(parseStoredReviews(localStorage.getItem(storageKey(productId))));
    } catch {
      // Storage unavailable: show the sample reviews only.
    }
    setLoaded(true);
  }, [productId]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey(productId), JSON.stringify(stored));
    } catch {
      // Storage full or blocked: the review stays visible until the page reloads.
    }
  }, [stored, loaded, productId]);

  const reviews = combineReviews(sampleReviews, stored);
  const average = averageRating(reviews);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(false);
    const result = validateReview({ rating, name, comment });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setStored((current) => [...current, createReview(result.value, new Date())]);
    setRating(null);
    setName("");
    setComment("");
    setSubmitted(true);
  }

  return (
    <section className="reviews" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading">Customer reviews</h2>
      {reviews.length === 0 ? (
        <p className="reviews-empty">No reviews yet</p>
      ) : (
        <>
          <div className="reviews-summary">
            <span className="reviews-average" data-testid="average-rating">
              {average.toFixed(1)}
            </span>
            <span className="review-stars" aria-hidden="true">
              {stars(Math.round(average))}
            </span>
            <span className="visually-hidden">
              Average rating {average.toFixed(1)} out of 5
            </span>
            <span data-testid="review-count">
              {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </span>
          </div>
          <ul className="review-list" aria-label="Reviews">
            {reviews.map((r) => (
              <li key={r.id}>
                <div className="review-head">
                  <strong>{r.name}</strong>
                  <span className="review-stars" aria-hidden="true">
                    {stars(r.rating)}
                  </span>
                  <span className="visually-hidden">
                    {r.rating} out of 5 stars
                  </span>
                  <time dateTime={r.date}>{formatReviewDate(r.date)}</time>
                </div>
                {r.comment && <p>{r.comment}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
      <form className="review-form" onSubmit={submit} noValidate>
        <h3>Write a review</h3>
        <fieldset
          aria-describedby={errors.rating ? "rating-error" : undefined}
        >
          <legend>Rating</legend>
          <div className="star-options">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n}>
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                />
                {n} {n === 1 ? "star" : "stars"}
              </label>
            ))}
          </div>
          {errors.rating && (
            <p className="field-error" id="rating-error" role="alert">
              {errors.rating}
            </p>
          )}
        </fieldset>
        <div className="field">
          <label htmlFor="review-name">Name</label>
          <input
            id="review-name"
            type="text"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && (
            <p className="field-error" id="name-error" role="alert">
              {errors.name}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor="review-comment">Review (optional)</label>
          <textarea
            id="review-comment"
            rows={4}
            value={comment}
            maxLength={MAX_COMMENT_LENGTH}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        <button className="button primary" type="submit">
          Submit review
        </button>
        {submitted && <p role="status">Thanks for your review.</p>}
      </form>
    </section>
  );
}
