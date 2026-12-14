import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import keycloak from "../auth/keycloak";
import {
  getOrderById,
  getOrderLines,
  cancelOrder,
} from "../services/orderService";
import type { Order, OrderLine } from "../services/orderService";
import { getProductById } from "../services/productService";
import type { Product } from "../services/productService";
import { getProductImage } from "../services/productImage";
import { useCart } from "../context/CartContext";
import { Helmet } from "react-helmet-async";

type OrderItem = {
  line: OrderLine;
  product: Product | null;
};

function OrderDetails() {
  const { orderId } = useParams<{ orderId: string }>();
  const { addToCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderId || !Number.isFinite(Number(orderId))) {
        setError("Invalid order ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const orderData = await getOrderById(Number(orderId));
        setOrder(orderData);

        const lines = await getOrderLines(Number(orderId));
        const enriched = await Promise.all(
          lines.map(async (line) => {
            try {
              const product = await getProductById(line.productId);
              return { line, product };
            } catch {
              return { line, product: null };
            }
          })
        );
        setItems(enriched);
      } catch (err) {
        console.error(err);
        setError("Failed to load order details.");
      } finally {
        setLoading(false);
      }
    };

    void loadOrder();
  }, [orderId]);

  const formatDate = (value?: string | null) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const status = order?.status;
  const statusText = status
    ? status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Status unavailable";
  const placed = Boolean(order?.createdDate);
  const shipped =
    Boolean(order?.shippedDate) ||
    status === "SHIPPED" ||
    status === "OUT_FOR_DELIVERY" ||
    status === "DELIVERED";
  const delivered = status === "DELIVERED";
  const cancelled = status === "CANCELLED";
  const canCancel = Boolean(order) && !cancelled;

  const handleBuyAgain = () => {
    items.forEach(({ product }) => {
      if (product && product.availableQuantity > 0) {
        addToCart(product);
      }
    });
  };

  const handleCancelOrder = async () => {
    const customerId = keycloak.tokenParsed?.sub;
    if (!orderId || !customerId) {
      setCancelError("Unable to identify your account or order.");
      return;
    }

    setCancelling(true);
    setCancelError("");
    setCancelSuccess("");

    try {
      await cancelOrder(Number(orderId), customerId);
      setOrder((current) =>
        current ? { ...current, status: "CANCELLED" } : current
      );
      setCancelSuccess("Order cancelled successfully.");
    } catch (err) {
      console.error(err);
      setCancelError("Failed to cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <main className="page"><p role="status">Loading order details...</p></main>;
  }

  if (error || !order) {
    return (
      <main className="page">
        <p className="profile-error" role="alert">{error || "Order not found."}</p>
        <Link to="/orders">Back to My Orders</Link>
      </main>
    );
  }

  return (
    <>
      <Helmet>
        <title>Order #{orderId} - NeoShop</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content={`Order #${orderId} details. Status: ${statusText}. Total: ₹${order.totalAmount.toFixed(2)}`}
        />
      </Helmet>

      <main className="page neo-order-detail-page">
        <Link to="/orders" className="neo-order-back">← Back to My Orders</Link>

        <header className="neo-order-detail-heading">
          <div>
            <p className="section-label">ORDER DETAILS</p>
            <h1>Order #{orderId}</h1>
            <p className="neo-order-subheading">
              {order.createdDate
                ? `Placed ${formatDate(order.createdDate)}`
                : "Order date unavailable"}
              <span>Order reference: {order.reference || "Unavailable"}</span>
            </p>
          </div>
          <span className={`neo-order-status status-${status?.toLowerCase() ?? "unknown"}`}>
            {statusText}
          </span>
        </header>

        <section className="neo-order-summary-grid" aria-label="Order summary">
          <article className="neo-order-panel neo-address-panel">
            <h2>Ship to</h2>
            {order.shippingAddress ? (
              <address>
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state}<br />
                {order.shippingAddress.postalCode}<br />
                {order.shippingAddress.country}
              </address>
            ) : (
              <p>Shipping address unavailable.</p>
            )}
          </article>

          <article className="neo-order-panel">
            <h2>Payment method</h2>
            <p className="neo-order-strong">
              {order.paymentMethod?.replaceAll("_", " ") || "Unavailable"}
            </p>
            <span className="neo-order-muted">
              Payment status: {order.paymentStatus || "PENDING"}
            </span>
          </article>

          <article className="neo-order-panel neo-order-cost-panel">
            <h2>Order summary</h2>
            <div className="neo-order-cost-row">
              <span>Order total</span>
              <strong>₹{order.totalAmount.toFixed(2)}</strong>
            </div>
            <p className="neo-order-muted">Final amount recorded for this order.</p>
          </article>
        </section>

        <section className="neo-order-items-panel">
          <div className="neo-order-section-heading">
            <div>
              <h2>Items in this order</h2>
              <p>{items.reduce((sum, item) => sum + item.line.quantity, 0)} item(s)</p>
            </div>
            {items.some(({ product }) => product && product.availableQuantity > 0) && (
              <button type="button" className="neo-order-buy-again" onClick={handleBuyAgain}>
                Buy again
              </button>
            )}
          </div>

          {items.length > 0 ? (
            <div className="neo-order-items-list">
              {items.map(({ line, product }) => (
                <article className="neo-order-product" key={line.id}>
                  <Link
                    to={product ? `/products/${product.id}` : "/products"}
                    className="neo-order-product-image"
                    aria-label={product?.name || `Product ${line.productId}`}
                  >
                    {product ? (
                      <img
                        src={getProductImage(product.imageUrls, product.name)}
                        alt={product.name}
                      />
                    ) : (
                      <span>Image unavailable</span>
                    )}
                  </Link>
                  <div className="neo-order-product-info">
                    {product ? (
                      <Link to={`/products/${product.id}`} className="neo-order-product-name">
                        {product.name}
                      </Link>
                    ) : (
                      <strong className="neo-order-product-name">
                        Product #{line.productId}
                      </strong>
                    )}
                    <span>Quantity: {line.quantity}</span>
                    {product && (
                      <span>
                        {product.availableQuantity > 0
                          ? "Currently available"
                          : "Currently out of stock"}
                      </span>
                    )}
                    {delivered && product && (
                      <Link to={`/products/${product.id}`} className="neo-order-review-link">
                        Write a product review
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="neo-order-empty-items">No items in this order.</p>
          )}
        </section>

        <section className="neo-order-tracking-panel">
          <h2>Order tracking</h2>
          {cancelled ? (
            <p className="neo-order-cancelled-message">This order has been cancelled.</p>
          ) : (
            <div className="neo-order-timeline">
              <div className={`neo-order-timeline-step ${placed ? "is-complete" : ""}`}>
                <span className="neo-order-timeline-dot">{placed ? "✓" : "1"}</span>
                <div>
                  <strong>Order placed</strong>
                  <small>{formatDate(order.createdDate) || "Awaiting confirmation"}</small>
                </div>
              </div>
              <span className={`neo-order-timeline-line ${shipped ? "is-complete" : ""}`} />
              <div className={`neo-order-timeline-step ${shipped ? "is-complete" : ""}`}>
                <span className="neo-order-timeline-dot">{shipped ? "✓" : "2"}</span>
                <div>
                  <strong>Shipped</strong>
                  <small>{formatDate(order.shippedDate) || "Not shipped yet"}</small>
                </div>
              </div>
              <span className={`neo-order-timeline-line ${delivered ? "is-complete" : ""}`} />
              <div className={`neo-order-timeline-step ${delivered ? "is-complete" : ""}`}>
                <span className="neo-order-timeline-dot">{delivered ? "✓" : "3"}</span>
                <div>
                  <strong>Delivered</strong>
                  <small>{formatDate(order.deliveredDate) || "Not delivered yet"}</small>
                </div>
              </div>
            </div>
          )}
        </section>

        <footer className="neo-order-detail-footer">
          <span>Order total</span>
          <strong>₹{order.totalAmount.toFixed(2)}</strong>
        </footer>

        {cancelError && <div className="profile-error" role="alert">{cancelError}</div>}
        {cancelSuccess && <div className="profile-success" role="status">{cancelSuccess}</div>}
        {canCancel && (
          <div className="neo-order-cancel-wrap">
            <button
              type="button"
              className="neo-order-cancel-button"
              onClick={handleCancelOrder}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Cancel order"}
            </button>
          </div>
        )}
      </main>
    </>
  );
}

export default OrderDetails;
