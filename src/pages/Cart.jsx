import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { cartService } from '../services/CartService';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import '../App.css';

export default function Cart() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    cartService.get(token)
      .then(setCart)
      .catch((e) => setError(e.message));
  }, [token]);

  async function run(action) {
    try {
      setError('');
      await action();
      setCart(await cartService.get(token));
    } catch (e) {
      setError(e.message);
    }
  }

  if (!cart) {
    return <p className="cart-message">{error || 'Loading your cart...'}</p>;
  }

  return (
    <main className="cart-page">

      <button
        className="continue-shopping-btn"
        onClick={() => navigate('/restaurants')}
      >
        ← Continue Shopping
      </button>

      <div className="cart-heading">
        <span className="orders-tag">YOUR ORDER</span>
        <h1>Your Cart</h1>
        <p>Review your items before placing your order.</p>
      </div>
      {error && <p className="cart-error">{error}</p>}
      {cart.items.length === 0 ? (
        <section className="cart-empty">
          <div className="cart-empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything to your cart yet.</p>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items-section">
            <div className="cart-restaurant">
              <div>
                <span className="cart-small-label">ORDER FROM</span>
                <h2>{cart.restaurantName}</h2>
              </div>
              <span className="cart-items-count">
                {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="cart-items-list">
              {cart.items.map((item) => (
                <article className="cart-item" key={item.menuItemId}>
                  <div className="cart-item-icon">🍔</div>

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <span>{item.unitPrice} EGP each</span>
                    <strong>{item.totalPrice} EGP</strong>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          run(() => cartService.update(token, item.menuItemId, item.quantity - 1))
                        }
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        disabled={item.quantity >= 100}
                        onClick={() =>
                          run(() => cartService.update(token, item.menuItemId, item.quantity + 1))
                        }
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="remove-item-btn"
                      onClick={() => run(() => cartService.remove(token, item.menuItemId))}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <button
              className="clear-cart-btn"
              onClick={() => {
                if (window.confirm('Are you sure you want to clear your cart?')) {
                  run(() => cartService.clear(token));
                }
              }}
            >
              Clear Cart
            </button>
          </section>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>{cart.subtotal} EGP</span>
            </div>

            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>{cart.deliveryFee} EGP</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <strong>Total</strong>
              <strong>{cart.total} EGP</strong>
            </div>

            <p className="summary-note">
              Delivery fees are included in your total.
            </p>
            <Link to="/checkout" className="checkout-btn">Proceed to checkout</Link>
          </aside>
        </div>
      )}
    </main>
  );
}