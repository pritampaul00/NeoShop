
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import "./neo-design.css";

import Products from "./pages/Products";
import Cart from "./pages/Cart";
import keycloak from "./auth/keycloak";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";

import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrderDetails from "./pages/AdminOrderDetails";

function App() {
  const username = keycloak.tokenParsed?.preferred_username;
  const { cartCount } = useCart();
  const { wishlistItems } = useWishlist();

  const isAuthenticated = keycloak.authenticated;

  const isAdmin =
    keycloak.hasRealmRole("ADMIN") ||
    keycloak.hasResourceRole("ADMIN", "neoshop");

  return (
    <BrowserRouter>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to={isAdmin ? "/admin" : "/"} className="logo">
            <span className="logo-mark">N</span>
            <span className="logo-text">NeoShop</span>
          </Link>

          <div className="nav-links" aria-label="Main navigation">
            <NavLink to="/" className="nav-link">
              Discover
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink to="/orders" className="nav-link">
                  My Orders
                </NavLink>

                <NavLink to="/wishlist" className="nav-link">
                  Wishlist ({wishlistItems.length})
                </NavLink>
              </>
            )}

            <NavLink to="/cart" className="nav-link">
              Cart ({cartCount})
            </NavLink>

            {isAuthenticated && (
              <NavLink to="/profile" className="nav-link">
                Profile
              </NavLink>
            )}
          </div>

          <div className="user-section">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/profile" className="user-profile-link">
                    Profile
                  </Link>
                )}

                <span className="user-greeting">Hi, {username}</span>

                <button
                  className="logout-button"
                  onClick={() => keycloak.logout()}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <span className="user-greeting">Welcome</span>

                <button
                  className="logout-button"
                  onClick={() => keycloak.login()}
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {!isAdmin && (
        <>
          <button
            type="button"
            className="hamburger"
            aria-label="Open navigation"
            aria-expanded="false"
            onClick={() => {
              document.querySelector(".mobile-nav-overlay")?.classList.toggle("active");
              document.querySelector(".mobile-nav")?.classList.toggle("active");
            }}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <div className="mobile-nav-overlay" />

          <div className="mobile-nav">
            <NavLink to="/" className="nav-link">
              Discover
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink to="/orders" className="nav-link">
                  My Orders
                </NavLink>

                <NavLink to="/wishlist" className="nav-link">
                  Wishlist ({wishlistItems.length})
                </NavLink>
              </>
            )}

            <NavLink to="/cart" className="nav-link">
              Cart ({cartCount})
            </NavLink>

            {isAuthenticated && (
              <NavLink to="/profile" className="nav-link">
                Profile
              </NavLink>
            )}
          </div>
        </>
      )}

      <Routes>
        <Route
          path="/"
          element={isAdmin ? <Navigate to="/admin" replace /> : <Products />}
        />

        <Route
          path="/products/:productId"
          element={isAdmin ? <Navigate to="/admin" replace /> : <ProductDetails />}
        />

        <Route
          path="/cart"
          element={isAdmin ? <Navigate to="/admin" replace /> : <Cart />}
        />

        <Route
          path="/checkout"
          element={
            !isAuthenticated ? (
              <Navigate to="/cart" replace />
            ) : isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <Checkout />
            )
          }
        />

        <Route
          path="/order-confirmation"
          element={
            !isAuthenticated ? (
              <Navigate to="/" replace />
            ) : isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <OrderConfirmation />
            )
          }
        />

        <Route
          path="/orders"
          element={isAdmin ? <Navigate to="/admin" replace /> : <Orders />}
        />

        <Route
          path="/orders/:orderId"
          element={
            !isAuthenticated ? (
              <Navigate to="/" replace />
            ) : isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <OrderDetails />
            )
          }
        />

        <Route
          path="/wishlist"
          element={
            !isAuthenticated ? (
              <Navigate to="/" replace />
            ) : isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <Wishlist />
            )
          }
        />

        <Route
          path="/profile"
          element={isAdmin ? <Navigate to="/admin" replace /> : <Profile />}
        />

        <Route
          path="/admin"
          element={isAdmin ? <AdminDashboard /> : <Navigate to="/" replace />}
        />

        <Route
          path="/admin/orders/:orderId"
          element={
            isAdmin ? <AdminOrderDetails /> : <Navigate to="/" replace />
          }
        />

        <Route
          path="*"
          element={<Navigate to={isAdmin ? "/admin" : "/"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
