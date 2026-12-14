import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/productService";
import type { Product } from "../services/productService";
import { getProductImage } from "../services/productImage";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import keycloak from "../auth/keycloak";
import { Helmet } from "react-helmet-async";

function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [sort, setSort] = useState("FEATURED");

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError("We couldn't load the collection. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  const handleWishlistClick = (product: Product) => {
    if (!keycloak.authenticated) {
      sessionStorage.setItem("neoshop-pending-wishlist", String(product.id));
      keycloak.login({ redirectUri: window.location.href });
      return;
    }
    toggleWishlist(product);
  };

  useEffect(() => {
    if (!keycloak.authenticated) return;
    const pendingProductId = sessionStorage.getItem("neoshop-pending-wishlist");
    if (!pendingProductId) return;
    const pendingProduct = products.find((product) => String(product.id) === pendingProductId);
    if (!pendingProduct) return;
    sessionStorage.removeItem("neoshop-pending-wishlist");
    if (!isWishlisted(pendingProduct.id)) toggleWishlist(pendingProduct);
  }, [products]);

  const categories = [
    "ALL",
    ...Array.from(new Set(products.map((product) => product.categoryName).filter((name): name is string => Boolean(name)))),
  ];

  const filteredProducts = products
    .filter((product) => {
      const term = search.trim().toLowerCase();
      const matchesSearch = !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        (product.categoryName ?? "").toLowerCase().includes(term);
      const matchesCategory = category === "ALL" || product.categoryName === category;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "PRICE_LOW") return a.price - b.price;
      if (sort === "PRICE_HIGH") return b.price - a.price;
      if (sort === "NAME") return a.name.localeCompare(b.name);
      if (sort === "NEWEST") return b.id - a.id;
      return 0;
    });

  const categoryCounts = categories.slice(1).map((name) => ({
    name,
    count: products.filter((product) => product.categoryName === name).length,
  }));

  if (loading) {
    return (
      <main className="page storefront-page" role="status" aria-label="Loading products">
        <div className="storefront-skeleton" aria-label="Loading products">
          <div className="skeleton-hero" />
          <div className="skeleton-heading" />
          <div className="skeleton-grid">{[1, 2, 3, 4].map((item) => <div className="skeleton-card" key={item} />)}</div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page storefront-page">
        <div className="storefront-error">
          <span className="eyebrow">NEOSHOP COLLECTION</span>
          <h1>Something went wrong.</h1>
          <p>{error}</p>
          <button className="primary-button" onClick={() => window.location.reload()}>Try again</button>
        </div>
      </main>
    );
  }

  return (
    <>
      <Helmet>
        <title>NeoShop Collection - Shop Electronics, Smartphones, Laptops &amp; More</title>
        <meta name="description" content="Explore the full NeoShop collection of smartphones, laptops, tablets, headphones, smartwatches, and gadgets. Filter by category, sort by price, and find your perfect device." />
        <meta name="keywords" content="electronics, smartphones, laptops, tablets, headphones, smartwatches, gaming accessories, computer accessories, chargers, speakers, online shopping India" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="NeoShop Collection - Shop Electronics, Smartphones, Laptops &amp; More" />
        <meta property="og:description" content="Explore the full NeoShop collection of smartphones, laptops, tablets, headphones, smartwatches, and gadgets." />
        <meta property="og:url" content="https://neoshop.in/" />
        <meta property="og:site_name" content="NeoShop" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="NeoShop Collection - Shop Electronics, Smartphones, Laptops &amp; More" />
        <meta name="twitter:description" content="Explore the full NeoShop collection of smartphones, laptops, tablets, headphones, smartwatches, and gadgets." />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "NeoShop Product Collection",
            "description": "Complete catalog of electronics products available at NeoShop",
            "numberOfItems": filteredProducts.length,
            "itemListElement": filteredProducts.slice(0, 20).map((product, index) => ({
              "@type": "ListItem",
              "position": index + 1,
              "item": {
                "@type": "Product",
                "name": product.name,
                "description": product.description,
                "sku": String(product.id),
                "brand": {
                  "@type": "Brand",
                  "name": product.categoryName || "NeoShop"
                },
                "offers": {
                  "@type": "Offer",
                  "price": product.price.toFixed(2),
                  "priceCurrency": "INR",
                  "availability": product.availableQuantity > 0
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                  "seller": {
                    "@type": "Organization",
                    "name": "NeoShop"
                  }
                },
                "image": getProductImage(product.imageUrls, product.name),
                "url": `https://neoshop.in/products/${product.id}`
              }
            }))
          })}
        </script>
      </Helmet>
      <main className="page storefront-page">
        <section className="storefront-hero" aria-labelledby="hero-title">
          <div className="storefront-hero-copy">
            <span className="eyebrow hero-eyebrow">A BETTER WAY TO SHOP</span>
            <h1 id="hero-title">Find your next <em>favourite</em> thing.</h1>
            <p>Thoughtful picks for everyday living. Explore the collection and find something that fits your life.</p>
            <div className="hero-actions">
              <a className="primary-button" href="#shop-collection">Explore collection <span aria-hidden="true">↗</span></a>
              <span className="hero-note">Discover something good today.</span>
            </div>
          </div>
          <div className="storefront-hero-art" aria-hidden="true">
            <div className="hero-art-orbit orbit-one" />
            <div className="hero-art-orbit orbit-two" />
            <div className="hero-art-disc"><span>N</span></div>
            <div className="hero-art-caption">THE NEOSHOP EDIT<br /><strong>CURATED FOR YOU</strong></div>
            <div className="hero-art-spark spark-one">✳</div>
            <div className="hero-art-spark spark-two">✦</div>
          </div>
          <div className="hero-bottom-line">
            <span>QUALITY FINDS</span><span aria-hidden="true">·</span><span>EVERYDAY ESSENTIALS</span><span aria-hidden="true">·</span><span>MADE FOR YOU</span>
          </div>
        </section>

        <section className="storefront-benefits" aria-label="Shopping benefits">
          <div><span className="benefit-mark">01</span><span><strong>Curated collection</strong><small>Explore products selected for you</small></span></div>
          <div><span className="benefit-mark">02</span><span><strong>Easy checkout</strong><small>A simple, secure way to pay</small></span></div>
          <div><span className="benefit-mark">03</span><span><strong>Order updates</strong><small>Keep track of your purchases</small></span></div>
        </section>

        {categoryCounts.length > 0 && (
          <section className="category-section" aria-labelledby="categories-heading">
            <div className="store-section-heading">
              <div><span className="eyebrow">BROWSE YOUR WAY</span><h2 id="categories-heading">Shop by category</h2></div>
              <span className="muted-note">{categoryCounts.length} categories</span>
            </div>
            <div className="category-tiles">
              {categoryCounts.slice(0, 4).map((item, index) => (
                <button
                  key={item.name}
                  className={`category-tile category-tone-${index + 1}`}
                  onClick={() => {
                    setCategory(item.name);
                    document.getElementById("shop-collection")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="category-tile-number">0{index + 1}</span>
                  <span className="category-tile-name">{item.name}</span>
                  <span className="category-tile-count">{item.count} {item.count === 1 ? "item" : "items"}</span>
                  <span className="category-tile-arrow" aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="products-section storefront-products" id="shop-collection" aria-labelledby="collection-heading">
          <div className="store-section-heading collection-heading">
            <div><span className="eyebrow">THE COLLECTION</span><h2 id="collection-heading">Find something you love.</h2><p>Browse the full NeoShop collection.</p></div>
            <span className="collection-total">{filteredProducts.length}<small> PRODUCTS</small></span>
          </div>

          <div className="collection-toolbar" role="search" aria-label="Filter and sort products">
            <div className="category-filters" aria-label="Filter by category">
              {categories.map((item) => (
                <button
                  key={item}
                  className={`category-filter ${category === item ? "active" : ""}`}
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                >
                  {item === "ALL" ? "All products" : item}
                </button>
              ))}
            </div>
            <div className="collection-tools">
              <label className="search-field">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search the collection"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search products"
                />
              </label>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort products"
              >
                <option value="FEATURED">Featured</option>
                <option value="NEWEST">Newest</option>
                <option value="PRICE_LOW">Price: low to high</option>
                <option value="PRICE_HIGH">Price: high to low</option>
                <option value="NAME">Name: A to Z</option>
              </select>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="product-grid neo-product-grid" role="list">
              {filteredProducts.map((product, index) => {
                const wished = keycloak.authenticated && isWishlisted(product.id);
                const inStock = product.availableQuantity > 0;
                return (
                  <article className="product-card neo-product-card" key={product.id} role="listitem">
                    <div className="neo-product-media">
                      <Link to={`/products/${product.id}`} className="neo-product-image-link" aria-label={`View ${product.name}`}>
                        <img
                          src={getProductImage(product.imageUrls, product.name)}
                          alt={product.name}
                          loading={index < 4 ? "eager" : "lazy"}
                        />
                      </Link>
                      <span className={`product-stock-tag ${inStock ? "in-stock" : "sold-out"}`}>
                        {inStock ? "AVAILABLE" : "SOLD OUT"}
                      </span>
                      <button
                        type="button"
                        className={`wishlist-button neo-wishlist-button ${wished ? "wishlisted" : ""}`}
                        onClick={() => handleWishlistClick(product)}
                        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                        aria-pressed={wished}
                      >
                        {wished ? "♥" : "♡"}
                      </button>
                    </div>
                    <div className="product-content neo-product-content">
                      <p className="product-category">{product.categoryName ?? `Category #${product.categoryId}`}</p>
                      <h3><Link to={`/products/${product.id}`} className="product-name-link">{product.name}</Link></h3>
                      <p className="product-description">{product.description}</p>
                      <div className="neo-product-footer">
                        <div>
                          <span className="price">₹{product.price.toFixed(2)}</span>
                          <span className="stock">{inStock ? `${product.availableQuantity} available` : "Currently unavailable"}</span>
                        </div>
                        <button
                          className="add-button neo-add-button"
                          disabled={!inStock}
                          onClick={() => addToCart(product)}
                        >
                          {inStock ? "Add to cart" : "Sold out"} <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="collection-empty" role="status">
              <span aria-hidden="true">⌕</span>
              <h3>No matching products</h3>
              <p>Try another search or clear your category filter.</p>
              <button className="text-button" onClick={() => { setSearch(""); setCategory("ALL"); }}>Clear filters</button>
            </div>
          )}
        </section>

        <section className="storefront-bottom-cta" aria-labelledby="cta-heading">
          <span className="eyebrow">YOUR NEXT GREAT FIND</span>
          <h2 id="cta-heading">Good things are<br /><em>closer than you think.</em></h2>
          <a href="#shop-collection" className="primary-button">Browse all products <span aria-hidden="true">↗</span></a>
        </section>
      </main>
    </>
  );
}

export default Products;