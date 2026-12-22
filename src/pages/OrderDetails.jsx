
import { useLocation, useNavigate } from "react-router-dom";

function OrderDetails({ order: orderProp, onBack }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const order = orderProp ?? state?.order;
  const goBack = onBack ?? (() => navigate("/my-orders"));

  if (!order) {
    return (
      <main className="order-details-page">
        <p>Order details aren't available here.</p>
        <button className="back-orders-btn" onClick={goBack}>← Back to My Orders</button>
      </main>
    );
  }

  const steps = [
    "Pending",
    "Preparing",
    "OutForDelivery",
    "Delivered",
  ];

  const currentStepIndex = steps.indexOf(order.status);
  

  const formatStep = (step) => {
    if (step === "OutForDelivery") return "Out for delivery";
    return step;
  };

  return (
    <main className="order-details-page">
      <button className="back-orders-btn" onClick={onBack}>
        ← Back to My Orders
      </button>

      <div className="details-heading">
        <span className="orders-tag">ORDER INFORMATION</span>
        <h1>Order #{order.orderId}</h1>
        <p>Here are the details of your order.</p>
      </div>

      <section className="details-summary">
        <div>
          <span className="details-label">Order Status</span>
          <span className={`order-status ${order.status.toLowerCase()}`}>
            {formatStep(order.status)}
          </span>
        </div>

        <div>
          <span className="details-label">Total Amount</span>
          <strong className="details-price">{order.totalPrice} EGP</strong>
        </div>

        <div>
          <span className="details-label">Delivery Address</span>
          <strong>{order.deliveryAddress || "Not provided"}</strong>
        </div>

        <div>
          <span className="details-label">Restaurant</span>
          <strong>{order.restaurantName || "Restaurant"}</strong>
        </div>
      </section>

      <section className="tracking-section">
        <h2>Order Tracking</h2>
        <p>Follow your order as it makes its way to you.</p>

        {order.status === "Cancelled" ? (
          <div className="cancelled-notice">
            <span>✕</span>
            <div>
              <strong>Order Cancelled</strong>
              <p>This order has been cancelled.</p>
            </div>
          </div>
        ) : (
          <div className="tracking-steps">
            {steps.map((step, index) => (
              <div
                key={step}
                className={`tracking-step ${
                  index <= currentStepIndex ? "completed" : ""
                }`}
              >
                <div className="tracking-circle">
                  {index < currentStepIndex ? "✓" : index + 1}
                </div>
                <span>{formatStep(step)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="order-items-section">
        <h2>Order Items</h2>

        {order.items && order.items.length > 0 ? (
          <div className="order-items-list">
            {order.items.map((item, idx) => (
              <div className="order-item" key={idx}>
                <div className="item-icon">🍔</div>

                <div className="item-information">
                  <strong>{item.menuItemTitle}</strong>
                  <span>Quantity: {item.quantity}</span>
                </div>

                <strong className="item-price">
                  {item.unitPrice * item.quantity} EGP
                </strong>
              </div>
            ))}
          </div>
        ) : (
          <p>No items found.</p>
        )}

        <div className="details-total">
          <span>Total Amount</span>
          <strong>{order.totalPrice} EGP</strong>
        </div>
      </section>
    </main>
  );
}

export default OrderDetails;
