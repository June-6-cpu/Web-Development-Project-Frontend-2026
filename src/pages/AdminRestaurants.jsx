import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyRestaurants, createRestaurant } from '../services/restaurantService';
import { getUsers, makeOwner, assignOwner } from '../services/adminService';
import '../App.css';
import './RestaurantsOwners.css';

const empty = { name: '', cuisineCategory: '', deliveryFee: '', estimatedDeliveryMinutes: '', ownerId: '' };

export default function AdminRestaurants() {
  const { token } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState('');

  const owners = users.filter((u) => u.role === 'RestaurantOwner');
  const others = users.filter((u) => u.role !== 'RestaurantOwner');

  async function load() {
    const [r, u] = await Promise.all([getMyRestaurants(token), getUsers(token)]);
    setRestaurants(r);
    setUsers(u);
  }

  useEffect(() => {
    load().catch((e) => setMessage(e.message));
  }, [token]);

  async function run(action, success) {
    try {
      await action();
      await load();
      setMessage(success);
    } catch (e) {
      setMessage(e.message);
    }
  }

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function handleCreate(e) {
    e.preventDefault();
    run(async () => {
      await createRestaurant({
        ...form,
        deliveryFee: Number(form.deliveryFee),
        estimatedDeliveryMinutes: Number(form.estimatedDeliveryMinutes),
        ownerId: Number(form.ownerId),
        isActive: true
      }, token);
      setForm(empty);
    }, 'Restaurant created.');
  }

  const ownerOptions = owners.map((o) => (
    <option key={o.userId} value={o.userId}>{o.fullName}</option>
  ));

  return (
    <div className="owners-page">
      <h1>Restaurants & Owners</h1>
      {message && <p className="menu-message">{message}</p>}

      <div className="forms">
        <section className="panel">
          <h2>Create Restaurant</h2>
          <form className="fields" onSubmit={handleCreate}>
            <input name="name" placeholder="Restaurant name" value={form.name} onChange={change} required />
            <input name="cuisineCategory" placeholder="Cuisine category" value={form.cuisineCategory} onChange={change} required />
            <input name="deliveryFee" type="number" min="0" step="1" placeholder="Delivery fee" value={form.deliveryFee} onChange={change} required />
            <input name="estimatedDeliveryMinutes" type="number" min="1" placeholder="Delivery time (minutes)" value={form.estimatedDeliveryMinutes} onChange={change} required />
            <select className="full" name="ownerId" value={form.ownerId} onChange={change} required>
              <option value="">Choose an owner</option>
              {ownerOptions}
            </select>
            <button className="create-btn full" type="submit">Create</button>
          </form>
        </section>

        <section className="panel">
          <h2>Make a user a restaurant owner</h2>
          <select value="" onChange={(e) => {
            const id = e.target.value;
            if (window.confirm('Make this user a restaurant owner?'))
              run(() => makeOwner(id, token), 'User is now a restaurant owner.');
          }}>
            <option value="">Choose a user</option>
            {others.map((u) => (
              <option key={u.userId} value={u.userId}>{u.fullName}</option>
            ))}
          </select>
        </section>
      </div>

      <div className="restaurant-grid">
        {restaurants.map((r) => (
          <div className="restaurant-card" key={r.restaurantId}>
            <h3>{r.name}</h3>
            <p>{r.cuisineCategory}</p>
            <label>
              Owner
              <select value={r.ownerId} onChange={(e) =>
                run(() => assignOwner(r.restaurantId, e.target.value, token), 'Owner updated.')}>
                {!owners.some((o) => o.userId === r.ownerId) && (
                  <option value={r.ownerId}>Not assigned to an owner</option>
                )}
                {ownerOptions}
              </select>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}