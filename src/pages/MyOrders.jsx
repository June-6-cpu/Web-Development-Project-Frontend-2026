
import { useEffect, useState } from "react";
import { getMyOrders, cancelOrder } from "../services/orderService";
import OrderDetails from "./OrderDetails";
import OrderReview from "../components/OrderReview";
import "../App.css";


function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setError("");
      const data = await getMyOrders();
      setOrders(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    try {
      await cancelOrder(orderId);
      await fetchOrders();
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) return <p className="orders-message">Loading your orders...</p>;

  if (selectedOrder) {
    return (
      <OrderDetails
        order={selectedOrder}
        onBack={() => setSelectedOrder(null)}
      />
    );
  }

  return (
    <main className="orders-page">
      <div className="orders-header">
        <div>
          <span className="orders-tag">YOUR ACCOUNT</span>
          <h1>My Orders</h1>
          <p>Track your orders and see what you've been enjoying.</p>
        </div>

        <div className="orders-count">
          <span>{orders.length}</span>
          <small>Total Orders</small>
        </div>
      </div>

      {error && <p className="orders-error">{error}</p>}

      {orders.length === 0 ? (
        <div className="orders-empty">
          <div className="empty-icon">🛍️</div>
          <h2>No orders yet</h2>
          <p>Your delicious meals will appear here once you place an order.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.orderId}>
              <div className="order-card-top">
                <div>
                  <span className="order-label">ORDER NUMBER</span>
                  <h3>#{order.orderId}</h3>
                </div>

                <span className={`order-status ${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-card-info">
                <div>
                  <span>Restaurant</span>
                  <strong>{order.restaurantName}</strong>
                </div>

                <div>
                  <span>Total Amount</span>
                  <strong className="order-price">
                    {order.totalPrice} EGP
                  </strong>
                </div>
              </div>

              <div className="order-card-actions">
                <button
                  className="view-order-btn"
                  onClick={() => setSelectedOrder(order)}
                >
                  View Details
                </button>

                {order.status === "Pending" && (
                  <button
                    className="cancel-order-btn"
                    onClick={() => handleCancel(order.orderId)}
                  >
                    Cancel Order
                  </button>
                )}
              </div>
              {order.status === "Delivered" && <OrderReview order={order} />}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default MyOrders;
