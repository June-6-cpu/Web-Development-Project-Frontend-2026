const API = 'http://localhost:5151/api';

async function request(path, token, method = 'GET') {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}

export const getUsers = (token) => request('/users', token);
export const makeOwner = (id, token) => request(`/users/${id}/make-owner`, token, 'PUT');
export const assignOwner = (id, ownerId, token) =>
  request(`/restaurants/${id}/owner/${ownerId}`, token, 'PUT');