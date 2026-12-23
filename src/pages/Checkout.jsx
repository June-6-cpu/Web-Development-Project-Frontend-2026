import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cartService } from '../services/CartService';
import '../App.css';

export default function Checkout() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [form, setForm] = useState({ deliveryAddress: '', phoneNumber: '', notes: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    cartService.get(token).then(setCart).catch((e) => setError(e.message));
  }, [token]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      setOrder(await cartService.checkout(token, {
        ...form,
        paymentMethod: 'CashOnDelivery',
        items: cart.items.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (order) {
    return (
      <main className="checkout-page checkout-card checkout-center">
        <h1>Order placed 🎉</h1>
        <p>Order #{order.orderId} is {order.status}.</p>
        <p>Total: {order.total ?? order.totalPrice} EGP, cash on delivery.</p>
        <button
            className="checkout-btn"
            onClick={() => navigate(`/OrderDetails/${order.orderId}`, {
              state: { order: { ...order, totalPrice: order.totalPrice ?? order.total } },
            })}
          >
            Track order
        </button>
      </main>
    );
  }

  if (!cart) return <p className="checkout-page">{error || 'Loading...'}</p>;

  if (cart.items.length === 0) {
    return (
      <p className="checkout-page">
        Your cart is empty. <Link to="/restaurants">Browse restaurants</Link>
      </p>
    );
  }

  return (
    <main className="checkout-page">
      <h1>Checkout</h1>

      <section className="checkout-card">
        <h2>{cart.restaurantName}</h2>
        {cart.items.map((item) => (
          <div className="checkout-row" key={item.menuItemId}>
            <span>{item.quantity} x {item.name}</span>
            <span>{item.totalPrice} EGP</span>
          </div>
        ))}
        <hr />
        <div className="checkout-row"><span>Subtotal</span><span>{cart.subtotal} EGP</span></div>
        <div className="checkout-row"><span>Delivery</span><span>{cart.deliveryFee} EGP</span></div>
        <div className="checkout-row checkout-total"><span>Total</span><span>{cart.total} EGP</span></div>
      </section>

      <form className="checkout-card checkout-form" onSubmit={handleSubmit}>
        <input name="deliveryAddress" placeholder="Delivery address" value={form.deliveryAddress}
          onChange={change} minLength={5} maxLength={300} required />
        <input name="phoneNumber" type="tel" placeholder="Phone number (01XXXXXXXXX)" value={form.phoneNumber}
          onChange={change} pattern="01[0125][0-9]{8}" required />
        <input name="notes" placeholder="Notes (optional)" value={form.notes}
          onChange={change} maxLength={500} />
        <p>Payment: Cash on delivery</p>
        {error && <p className="checkout-error" role="alert">{error}</p>}
        <button type="submit" className="checkout-btn" disabled={sending}>
          {sending ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </main>
  );
}