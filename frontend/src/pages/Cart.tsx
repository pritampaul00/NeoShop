import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getProductImage } from "../services/productImage";
import { Helmet } from "react-helmet-async";

function Cart() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    cartTotal,
  } = useCart();

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <>
        <Helmet>
          <title>Your Cart - NeoShop</title>
          <meta name="robots" content="noindex, nofollow" />
          <meta name="description" content="Your NeoShop shopping cart is empty. Explore products to add to your cart." />
        </Helmet>
        <main className="page">
          <section className="cart-empty cart-empty-refresh">
            <div className="cart-empty-mark" aria-hidden="true">N</div>
            <p className="section-label">YOUR SHOPPING BAG</p>
            <h1>Your cart is waiting</h1>
            <p>Discover something you love and it will appear here.</p>
            <Link to="/" className="continue-shopping-button">Explore products</Link>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Shopping Cart - NeoShop</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content={"Review your NeoShop shopping cart. " + itemCount + " items, total ₹" + cartTotal.toFixed(2) + ". Free shipping on all orders."} />
      </Helmet>
      <main className="page cart-page-refresh">
        <div className="checkout-steps" aria-label="Checkout progress">
          <div className="progress-indicator">
            <div className="progress-step progress-step-active">
              <span className="progress-dot">1</span>
              <span className="progress-label">Cart</span>
            </div>
            <span className="progress-line" />
            <div className="progress-step">
              <span className="progress-dot">2</span>
              <span className="progress-label">Delivery</span>
            </div>
            <span className="progress-line" />
            <div className="progress-step">
              <span className="progress-dot">3</span>
              <span className="progress-label">Payment</span>
            </div>
          </div>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <article className="cart-item cart-item-refresh" key={item.id}>
                <Link to={`/products/${item.id}`} className="cart-item-image cart-image-refresh">
                  <img src={getProductImage(item.imageUrls, item.name)} alt={item.name} />
                </Link>

                <div className="cart-item-info">
                  <p className="product-category">Product</p>
                  <h3><Link to={`/products/${item.id}`} className="cart-product-link">{item.name}</Link></h3>
                  <p className="cart-item-price">₹{item.price.toFixed(2)}</p>
                  <p className="cart-stock-note">
                    {item.availableQuantity > 0 ? `${item.availableQuantity} available` : "Currently unavailable"}
                  </p>
                  <button type="button" className="remove-button cart-remove-refresh" onClick={() => removeFromCart(item.id)}>
                    Remove item
                  </button>
                </div>

                <div className="cart-quantity-block">
                  <span className="cart-field-label">Quantity</span>
                  <div className="quantity-control cart-quantity-refresh">
                    <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => decreaseQuantity(item.id)} disabled={item.quantity <= 1}>−</button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => increaseQuantity(item.id)} disabled={item.quantity >= item.availableQuantity}>+</button>
                  </div>
                </div>

                <div className="cart-item-total cart-total-refresh">
                  <span className="cart-field-label">Subtotal</span>
                  <strong>₹{(item.price * item.quantity).toFixed(2)}</strong>
                </div>
              </article>
            ))}
          </div>

          <div className="cart-summary cart-summary-refresh">
            <p className="section-label">SUMMARY</p>
            <h2>Your order</h2>
            <div className="summary-row">
              <span>Subtotal ({itemCount} items)</span>
              <strong>₹{cartTotal.toFixed(2)}</strong>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <strong className="free-shipping-label">Free</strong>
            </div>
            <p className="cart-shipping-note">Shipping is free on this order.</p>
            <div className="summary-divider" />
            <div className="summary-total">
              <span>Total</span>
              <strong>₹{cartTotal.toFixed(2)}</strong>
            </div>
            <Link to="/checkout" className="checkout-button cart-checkout-cta">Continue to checkout <span aria-hidden="true">→</span></Link>
            <div className="cart-trust-note"><span aria-hidden="true">✓</span> Secure checkout with protected payment</div>
          </div>
        </div>
      </main>
    </>
  );
}

export default Cart;
