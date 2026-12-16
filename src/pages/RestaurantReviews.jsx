import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getReviews, addReview, updateReview, deleteReview } from "../services/ReviewService";
import RatingSummary from "../components/RatingSummary";
import ReviewCard from "../components/ReviewCard";
import StarRating from "../components/StarRating";
import "./Reviews.css";

export default function RestaurantReviews() {
  const { id } = useParams();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getReviews(id).then(setReviews).catch(() => setError("Couldn't load reviews."));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || !comment.trim()) {
      setError("Add a star rating and a comment.");
      return;
    }
    try {
      const review = await addReview(id, { rating, comment: comment.trim() });
      setReviews((prev) => [review, ...prev]);
      setRating(0);
      setComment("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async (reviewId, changes) => {
    try {
      await updateReview(id, reviewId, changes);
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, ...changes } : r)));
      setError("");
      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Delete your review?")) return;
    try {
      await deleteReview(id, reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <main className="reviews-page">
      <h1>Reviews</h1>
      <RatingSummary reviews={reviews} />

      <form onSubmit={handleSubmit} className="review-form">
        <div><StarRating value={rating} onChange={setRating} /></div>
        <textarea placeholder="How was it?" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit">Post review</button>
      </form>

      {reviews.map((r) => (
        <ReviewCard key={r.id} review={r} onSave={handleSave} onDelete={handleDelete} />
      ))}
    </main>
  );
}