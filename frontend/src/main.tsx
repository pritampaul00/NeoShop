import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import "./neo-design.css";
import "./storefront-polish.css";
import "@designcodeio/threeui/style.css";
import keycloak from "./auth/keycloak";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { HelmetProvider } from "react-helmet-async";

keycloak
  .init({
    onLoad: "check-sso",
    checkLoginIframe: false,
  })
  .then((authenticated) => {
    if (authenticated) {
      // Refresh the token every 60 seconds if it is close to expiry.
      window.setInterval(() => {
        keycloak
          .updateToken(70)
          .then((refreshed) => {
            if (refreshed) {
              console.log("Keycloak token refreshed");
            }
          })
          .catch((error) => {
            console.error("Token refresh failed:", error);
          });
      }, 60000);
    }

    ReactDOM.createRoot(
      document.getElementById("root")!
    ).render(
      <React.StrictMode>
        <HelmetProvider>
          <CartProvider>
            <WishlistProvider>
              <App />
            </WishlistProvider>
          </CartProvider>
        </HelmetProvider>
      </React.StrictMode>
    );
  })
  .catch((error) => {
    console.error(
      "Keycloak initialization failed:",
      error
    );
  });
