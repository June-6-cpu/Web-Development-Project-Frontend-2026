const API_URL = 'http://localhost:5151/api/orders';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

async function request(path, method, body, errorMessage) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: getHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || data.title || errorMessage);
  }

  return response.json();
}

export const createOrder = (orderData) =>
  request('', 'POST', orderData, 'Failed to place your order.');

export const getMyOrders = () =>
  request('/my-orders', 'GET', null, 'Failed to load your orders.');

export const cancelOrder = (orderId) =>
  request(`/${orderId}/cancel`, 'PUT', null, 'Failed to cancel the order.');

export const getRestaurantOrders = (restaurantId) =>
  request(`/restaurant/${restaurantId}`, 'GET', null, 'Failed to load restaurant orders.');

export const updateOrderStatus = (orderId, status) =>
  request(`/${orderId}/status`, 'PUT', { newStatus: status }, 'Failed to update order status.');