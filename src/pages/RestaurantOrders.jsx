import { useEffect, useState } from 'react';
import { getMyRestaurants } from '../services/restaurantService';
import { getRestaurantOrders, updateOrderStatus } from '../services/orderService';

const steps = ['Pending', 'Preparing', 'OutForDelivery', 'Delivered'];

export default function RestaurantOrders() {
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyRestaurants(localStorage.getItem('token'))
      .then(setRestaurants)
      .catch((e) => setError(e.message));
  }, []);

  async function load(id) {
    setRestaurantId(id);
    setOrders([]);
    setError('');
    if (!id) return;

    try {
      setOrders(await getRestaurantOrders(id));
    } catch (e) {
      setError(e.message);
    }
  }

  async function moveTo(orderId, status) {
  try {
    setError('');
    await updateOrderStatus(orderId, status);
    setOrders(await getRestaurantOrders(restaurantId));
  } catch (e) {
    setError(e.message);
  }
}

  return (
    <div className="owner-orders">
      <h1>Restaurant Orders</h1>

      <div className="search-form">
        <select value={restaurantId} onChange={(e) => load(e.target.value)}>
          <option value="">Select your restaurant</option>
          {restaurants.map((r) => (
            <option key={r.restaurantId} value={r.restaurantId}>{r.name}</option>
          ))}
        </select>
      </div>

      {error && <p className="orders-error">{error}</p>}
      {restaurantId && !error && orders.length === 0 && <p>No orders found.</p>}

      <div className="orders-list">
        {orders.map((order) => {
          const current = steps.indexOf(order.status);
          const next = current >= 0 ? steps[current + 1] : null;

          return (
            <div className="order-card" key={order.orderId}>
              <h3>Order #{order.orderId}: {order.customerName}</h3>
              <p>{order.items.map((i) => `${i.quantity} × ${i.menuItemTitle}`).join(', ')}</p>
              <p>{order.deliveryAddress} · {order.totalPrice} EGP</p>

              {order.status === 'Cancelled' ? (
                <span className="order-status cancelled">Cancelled</span>
              ) : (
                <div className="tracking-steps">
                  {steps.map((step, i) => (
                    <div key={step} className={`tracking-step ${i <= current ? 'completed' : ''}`}>
                      <span className="tracking-circle">{i + 1}</span>
                      {step}
                    </div>
                  ))}
                </div>
              )}

              {next && (
                <button className="view-order-btn" onClick={() => moveTo(order.orderId, next)}>
                  Mark as {next}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}