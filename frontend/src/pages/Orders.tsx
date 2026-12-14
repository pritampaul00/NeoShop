import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { getOrders, getOrderLines } from "../services/orderService";
import type { Order, OrderLine } from "../services/orderService";
import { getCustomers } from "../services/customerService";
import { getProductById } from "../services/productService";
import type { Product } from "../services/productService";
import { getProductImage } from "../services/productImage";
import keycloak from "../auth/keycloak";
import { Helmet } from "react-helmet-async";

type OrderItem = {
  line: OrderLine;
  product: Product | null;
};

type OrderWithItems = {
  order: Order;
  items: OrderItem[];
};

type Filter = "ALL" | "NOT_SHIPPED" | "DELIVERED" | "CANCELLED";

function Orders() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        const email = keycloak.tokenParsed?.email;
        if (!email) throw new Error("Unable to identify the logged-in user.");

        const customers = await getCustomers();
        const customer = customers.find(
          (item) => item.email?.toLowerCase() === email.toLowerCase()
        );
        if (!customer) throw new Error("Customer account not found.");

        const allOrders = await getOrders();
        const customerOrders = allOrders
          .filter((order) => order.customerId === customer.id)
          .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());

        const enriched = await Promise.all(
          customerOrders.map(async (order): Promise<OrderWithItems> => {
            try {
              const lines = await getOrderLines(order.orderId);
              const items = await Promise.all(
                lines.map(async (line): Promise<OrderItem> => {
                  try {
                    const product = await getProductById(line.productId);
                    return { line, product };
                  } catch {
                    return { line, product: null };
                  }
                })
              );
              return { order, items };
            } catch {
              return { order, items: [] };
            }
          })
        );

        if (active) setOrders(enriched);
      } catch (err) {
        console.error(err);
        if (active) setError(err instanceof Error ? err.message : "Failed to load orders.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => { active = false; };
  }, []);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter(({ order, items }) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "NOT_SHIPPED" && ["PENDING", "CONFIRMED"].includes(order.status)) ||
        order.status === filter;
      const matchesSearch =
        !query ||
        String(order.orderId).includes(query) ||
        order.reference.toLowerCase().includes(query) ||
        items.some(({ product }) => product?.name.toLowerCase().includes(query));
      return matchesFilter && matchesSearch;
    });
  }, [orders, search, filter]);

  const formatDate = (value: string) => {
    if (!value) return "";
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit", month: "long", year: "numeric"
    });
  };

  const statusLabel = (status: Order["status"]) =>
    status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

  if (loading) {
    return (
      <>
        <Helmet>
          <title>Your Orders - NeoShop</title>
          <meta name="robots" content="noindex, nofollow" />
          <meta name="description" content="Loading your orders..." />
        </Helmet>
        <main className="page orders-page"><div className="loading">Loading your orders...</div></main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Helmet>
          <title>Your Orders - NeoShop</title>
          <meta name="robots" content="noindex, nofollow" />
          <meta name="description" content="Error loading orders." />
        </Helmet>
        <main className="page orders-page"><div className="error">{error}</div></main>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Your Orders - NeoShop</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content="View and manage your NeoShop order history. Track shipments, view details, and reorder." />
      </Helmet>
      <main className="page orders-page">
      <div className="orders-breadcrumb">
        <Link to="/profile">Your Account</Link>
        <span aria-hidden="true">›</span>
        <span>Your Orders</span>
      </div>

      <section className="orders-section">
        <div className="orders-title-row">
          <div>
            <p className="section-label">YOUR ACCOUNT</p>
            <h1>Your Orders</h1>
          </div>
          <div className="orders-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by order number or product"
              aria-label="Search orders"
            />
          </div>
        </div>

        <div className="orders-toolbar">
          <nav className="orders-tabs" aria-label="Order filters">
            <button className={filter === "ALL" ? "active" : ""} onClick={() => setFilter("ALL")}>Orders</button>
            <button className={filter === "NOT_SHIPPED" ? "active" : ""} onClick={() => setFilter("NOT_SHIPPED")}>Not Yet Shipped</button>
            <button className={filter === "DELIVERED" ? "active" : ""} onClick={() => setFilter("DELIVERED")}>Delivered</button>
            <button className={filter === "CANCELLED" ? "active" : ""} onClick={() => setFilter("CANCELLED")}>Cancelled</button>
          </nav>
          <span className="orders-result-count">{visibleOrders.length} of {orders.length} orders</span>
        </div>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <h3>No orders yet</h3>
            <p>Your purchases will appear here.</p>
            <Link to="/" className="orders-primary-link">Start shopping</Link>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="orders-empty"><h3>No matching orders</h3><p>Try another search or order filter.</p></div>
        ) : (
          <div className="orders-list">
            {visibleOrders.map(({ order, items }) => (
              <article className="amazon-order-card" key={order.orderId}>
                <div className="amazon-order-meta">
                  <div><span>ORDER PLACED</span><strong>{formatDate(order.createdDate)}</strong></div>
                  <div><span>TOTAL</span><strong>₹{order.totalAmount.toFixed(2)}</strong></div>
                  <div className="orders-ship-to"><span>SHIP TO</span><strong>My Account</strong></div>
                  <div className="orders-order-number"><span>ORDER # {order.orderId}</span><Link to={`/orders/${order.orderId}`}>View order details</Link></div>
                </div>

                <div className="amazon-order-body">
                  <div className="amazon-order-content">
                    <div className={`amazon-delivery-heading status-${order.status.toLowerCase()}`}>
                      {order.status === "DELIVERED" ? `Delivered${order.deliveredDate ? ` ${formatDate(order.deliveredDate)}` : ""}` : statusLabel(order.status)}
                    </div>
                    <p className="amazon-delivery-subtitle">
                      {order.status === "DELIVERED" ? "Your package was delivered." :
                       order.status === "CANCELLED" ? "This order was cancelled." :
                       order.status === "SHIPPED" || order.status === "OUT_FOR_DELIVERY" ? "Your package is on its way." :
                       "Your order is being prepared."}
                    </p>

                    {items.length > 0 ? items.map(({ line, product }) => (
                      <div className="amazon-order-item" key={line.id}>
                        <Link to={product ? `/products/${product.id}` : `/orders/${order.orderId}`} className="amazon-order-image">
                          {product ? <img src={getProductImage(product.imageUrls, product.name)} alt={product.name} /> : <span>Product</span>}
                        </Link>
                        <div className="amazon-order-product-info">
                          <Link to={product ? `/products/${product.id}` : `/orders/${order.orderId}`} className="amazon-order-product-name">
                            {product?.name || `Product #${line.productId}`}
                          </Link>
                          <span>Quantity: {line.quantity}</span>
                        </div>
                      </div>
                    )) : (
                      <p className="amazon-order-no-items">Product details are unavailable for this order.</p>
                    )}
                  </div>

                  <div className="amazon-order-actions">
                    <Link to={`/orders/${order.orderId}`} className="amazon-action-primary">View order details</Link>
                    {items.map(({ line, product }) => product && (
                      <Link key={line.id} to={`/products/${product.id}`} className="amazon-action-secondary">{order.status === "DELIVERED" ? "Write a product review" : "View product"}</Link>
                    ))}
                    <span className="amazon-payment-label">{order.paymentMethod.replaceAll("_", " ")} · {order.paymentStatus || "PAYMENT PENDING"}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
    </>
  );
}

export default Orders;