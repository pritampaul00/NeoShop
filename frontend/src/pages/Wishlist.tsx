import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { getProductImage } from "../services/productImage";
import { Helmet } from "react-helmet-async";

function Wishlist() {
  const { wishlistItems, removeFromWishlist } = useWishlist();

  const { addToCart } = useCart();

  return (
    <>
      <Helmet>
        <title>Wishlist - NeoShop</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content={wishlistItems.length === 0
          ? "Your NeoShop wishlist is empty. Save products you love for later."
          : `Your NeoShop wishlist with ${wishlistItems.length} saved items.`} />
      </Helmet>
      <main className="page wishlist-page-refresh">
        <section className="wishlist-section">
          <div className="section-header">
            <div>
              <p className="section-label">YOUR SAVED ITEMS</p>
              <h1>Wishlist</h1>
            </div>
          </div>
          <span className="product-count">{wishlistItems.length} {wishlistItems.length === 1 ? "item" : "items"}</span>

          {wishlistItems.length === 0 ? (
            <div className="empty-wishlist">
              <div className="empty-wishlist-icon" aria-hidden="true">♡</div>
              <h2>Your wishlist is empty</h2>
              <p>Save products you love and come back to them later.</p>
              <Link to="/" className="continue-shopping-button">Explore Products</Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlistItems.map((product) => (
                <article className="wishlist-card" key={product.id}>
                  <div className="wishlist-image">
                    <img
                      src={getProductImage(product.imageUrls, product.name)}
                      alt={product.name}
                    />
                  </div>

                  <div className="wishlist-content">
                    <p className="product-category">
                      {product.categoryName ?? `Category #${product.categoryId}`}
                    </p>

                    <h3>
                      <Link
                        to={`/products/${product.id}`}
                        className="product-name-link"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <p className="wishlist-description">{product.description}</p>

                    <div className="wishlist-price">
                      ₹{product.price.toFixed(2)}
                    </div>

                    <p className="wishlist-stock">
                      {product.availableQuantity > 0
                        ? `${product.availableQuantity} available`
                        : "Out of stock"}
                    </p>

                    <div className="wishlist-actions">
                      <button
                        className="wishlist-cart-button"
                        disabled={product.availableQuantity <= 0}
                        onClick={() => {
                          addToCart(product);
                          removeFromWishlist(product.id);
                        }}
                      >
                        Move to Cart
                      </button>

                      <button
                        className="wishlist-remove-button"
                        onClick={() => removeFromWishlist(product.id)}
                      >
                        Remove
                      </button>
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

export default Wishlist;