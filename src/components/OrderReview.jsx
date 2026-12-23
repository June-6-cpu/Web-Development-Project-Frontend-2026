import { useState } from 'react';
import StarRating from './StarRating';
import { addReview } from '../services/ReviewService';
import '../pages/Reviews.css';

export default function OrderReview({ order }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!rating || !comment.trim()) return setMessage('Add a star rating and a comment.');
    try {
      await addReview(order.restaurantId, { orderId: order.orderId, rating, comment: comment.trim() });
      setMessage('Thanks for your review!');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <form className="review-form" onSubmit={submit} style={{ marginTop: 20, marginBottom: 0 }}>
      <div><StarRating value={rating} onChange={setRating} /></div>
      <textarea rows={2} placeholder="How was it?" value={comment}
        onChange={(e) => setComment(e.target.value)} />
      {message && <p>{message}</p>}
      <button type="submit">Post review</button>
    </form>
  );
}