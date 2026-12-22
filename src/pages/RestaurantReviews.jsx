
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  getReviews,
  addReview,
  updateReview,
  deleteReview,
} from "../services/ReviewService";

import { useAuth } from "../context/AuthContext";
import RatingSummary from "../components/RatingSummary";
import ReviewCard from "../components/ReviewCard";
import StarRating from "../components/StarRating";


import "./Reviews.css";

export default function RestaurantReviews() {
  const navigate = useNavigate();
  const { id } = useParams();

  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  // Check whether the logged-in user is a restaurant owner
  const isRestaurantOwner =
    user?.role?.toLowerCase() === "restaurantowner";

  useEffect(() => {
    getReviews(id)
      .then(setReviews)
      .catch(() => setError("Couldn't load reviews."));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rating || !comment.trim()) {
      setError("Add a star rating and a comment.");
      return;
    }

    try {
      const review = await addReview(id, {
        rating,
        comment: comment.trim(),
      });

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

      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, ...changes } : r
        )
      );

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

      setReviews((prev) =>
        prev.filter((r) => r.id !== reviewId)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <main className="reviews-page">
      <button
        className="continue-shopping-btn"
        onClick={() => navigate("/restaurants")}
      >
        ← Back to Restaurants
      </button>

      <div className="details-heading">
        <span className="section-tag">CUSTOMER FEEDBACK</span>

        <h1>Reviews</h1>

        <p>
          {isRestaurantOwner
            ? "View customer feedback and ratings for your restaurant."
            : "See what others think and share your experience."}
        </p>
      </div>

      <RatingSummary reviews={reviews} />

     
      {user?.role === 'Customer' && (
        <form onSubmit={handleSubmit} className="review-form">
          <div>
            <StarRating
              value={rating}
              onChange={setRating}
            />
          </div>

          <textarea
            placeholder="How was it?"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}

          <button type="submit">
            Post review
          </button>
        </form>
      )}

      {error && isRestaurantOwner && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      {/* Display reviews to both customers and owners */}
      <section className="reviews-list">
        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          reviews.map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              onSave={isRestaurantOwner ? undefined : handleSave}
              onDelete={isRestaurantOwner ? undefined : handleDelete}
            />
          ))
        )}
      </section>
    </main>
  );
}
