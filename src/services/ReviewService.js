const API_URL = "http://localhost:5151/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_URL}/restaurants/${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong. Log in again and retry.");
  return data;
}

export const getReviews = (restaurantId) => request(`${restaurantId}/reviews`);

export const addReview = (restaurantId, review) =>
  request(`${restaurantId}/reviews`, { method: "POST", body: JSON.stringify(review) });

export const updateReview = (restaurantId, reviewId, review) =>
  request(`${restaurantId}/reviews/${reviewId}`, { method: "PUT", body: JSON.stringify(review) });

export const deleteReview = (restaurantId, reviewId) =>
  request(`${restaurantId}/reviews/${reviewId}`, { method: "DELETE" });