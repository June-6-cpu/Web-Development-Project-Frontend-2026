import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { cartService } from '../services/CartService';

export default function Cart() {
  const { token } = useAuth();
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    cartService.get(token).then(setCart).catch((e) => setError(e.message));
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

  if (!cart) return <p>{error || 'Loading...'}</p>;

  return (
    <div>
      <h1>Your Cart</h1>
      {error && <p>{error}</p>}

      {cart.items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <h2>{cart.restaurantName}</h2>
          {cart.items.map((item) => (
            <div key={item.menuItemId}>
              <span>{item.name} ({item.unitPrice} EGP) </span>
              <button
                disabled={item.quantity <= 1}
                onClick={() => run(() => cartService.update(token, item.menuItemId, item.quantity - 1))}
              >
                -
              </button>
              <span> {item.quantity} </span>
              <button
                disabled={item.quantity >= 100}
                onClick={() => run(() => cartService.update(token, item.menuItemId, item.quantity + 1))}
              >
                +
              </button>
              <span> = {item.totalPrice} EGP </span>
              <button onClick={() => run(() => cartService.remove(token, item.menuItemId))}>
                Remove
              </button>
            </div>
          ))}

          <p>Subtotal: {cart.subtotal} EGP</p>
          <p>Delivery: {cart.deliveryFee} EGP</p>
          <h3>Total: {cart.total} EGP</h3>
          <button onClick={() => run(() => cartService.clear(token))}>Clear cart</button>
        </>
      )}
    </div>
  );
}
