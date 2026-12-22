const API_URL = 'http://localhost:5151/api';

async function request(path, token, method = 'GET', body) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || data.title || 'Something went wrong.');
  }

  return res.status === 204 ? null : res.json();
}

export const cartService = {
  get: (token) => request('/cart', token),
  add: (token, menuItemId, quantity) =>
    request('/cart/items', token, 'POST', { menuItemId, quantity }),
  update: (token, menuItemId, quantity) =>
    request(`/cart/items/${menuItemId}`, token, 'PUT', { quantity }),
  remove: (token, menuItemId) =>
    request(`/cart/items/${menuItemId}`, token, 'DELETE'),
  clear: (token) => request('/cart', token, 'DELETE'),
  checkout: (token, data) => request('/orders', token, 'POST', data),
};