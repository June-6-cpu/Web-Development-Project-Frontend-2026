import { useState } from "react";
import StarRating from "./StarRating";

export default function ReviewCard({ review, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(review.rating);
  const [comment, setComment] = useState(review.comment);

  const startEditing = () => {
    setRating(review.rating);
    setComment(review.comment);
    setEditing(true);
  };

  const save = async () => {
    if (!comment.trim()) return;
    if (await onSave(review.id, { rating, comment: comment.trim() })) setEditing(false);
  };

  return (
    <article className="review-card">
      <strong>{review.name}</strong>{" "}
      <small>{new Date(review.date).toLocaleDateString()}</small>

      {editing ? (
        <div className="review-edit">
          <div><StarRating value={rating} onChange={setRating} /></div>
          <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
      ) : (
        <>
          <div><StarRating value={review.rating} /></div>
          <p>{review.comment}</p>
        </>
      )}

      {review.isMine && (
        <div className="review-actions">
          {editing ? (
            <>
              <button type="button" onClick={save}>Save</button>
              <button type="button" onClick={() => setEditing(false)}>Cancel</button>
            </>
          ) : (
            <>
              <button type="button" onClick={startEditing}>Edit</button>
              <button type="button" onClick={() => onDelete(review.id)}>Delete</button>
            </>
          )}
        </div>
      )}
    </article>
  );
}