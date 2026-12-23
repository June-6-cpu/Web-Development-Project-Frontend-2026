import StarRating from "./StarRating";

export default function RatingSummary({ reviews }) {
  if (reviews.length === 0) return <p className="empty">No reviews yet. Be the first to write one.</p>;

  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  return (
    <div className="rating-summary">
      <strong className="average">{average.toFixed(1)}</strong>
      <StarRating value={average} />
      <p>{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
    </div>
  );
}