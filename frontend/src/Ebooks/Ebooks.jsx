import "./Ebooks.css";
import "../Home/Topbooks/Topbooks.css";
import { useState } from "react";
import { useProducts } from "../context/ProductContext";
import BookCover from "../Home/BookCover/BookCover";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { slugify } from "../utils/slugify";
import SEO, { SITE_URL } from "../SEO.jsx";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const resolveImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return "";
  const price = Number(value);
  if (!Number.isFinite(price)) return "";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
};

const getProductCreatedAt = (book) => {
  const date = Date.parse(
    book.createdAt || book.created_at || book.updatedAt || "",
  );
  if (Number.isFinite(date)) return date;

  const id = String(book._id || "");
  return /^[\da-f]{24}$/i.test(id)
    ? Number.parseInt(id.slice(0, 8), 16) * 1000
    : 0;
};

const getProductPrice = (book) => {
  const value = Number(book.price ?? book.variants?.[0]?.price);
  return Number.isFinite(value) ? value : null;
};

const Ebooks = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products, loading, error } = useProducts();
  const [sortBy, setSortBy] = useState("new-old");
  const sortedProducts = [...products].sort((first, second) => {
    switch (sortBy) {
      case "z-a":
        return (second.title || "").localeCompare(
          first.title || "",
          undefined,
          {
            sensitivity: "base",
          },
        );
      case "new-old":
        return (
          getProductCreatedAt(second) - getProductCreatedAt(first) ||
          String(second._id || "").localeCompare(String(first._id || ""))
        );
      case "old-new":
        return (
          getProductCreatedAt(first) - getProductCreatedAt(second) ||
          String(first._id || "").localeCompare(String(second._id || ""))
        );
      case "price-high-low": {
        const firstPrice = getProductPrice(first);
        const secondPrice = getProductPrice(second);
        if (firstPrice === null) return secondPrice === null ? 0 : 1;
        if (secondPrice === null) return -1;
        return secondPrice - firstPrice;
      }
      case "price-low-high": {
        const firstPrice = getProductPrice(first);
        const secondPrice = getProductPrice(second);
        if (firstPrice === null) return secondPrice === null ? 0 : 1;
        if (secondPrice === null) return -1;
        return firstPrice - secondPrice;
      }
      case "a-z":
      default:
        return (first.title || "").localeCompare(
          second.title || "",
          undefined,
          {
            sensitivity: "base",
          },
        );
    }
  });
  const pageSEO = (
    <SEO
      title="Browse E-Books"
      description="Discover your next favourite read from ZYORA's collection of captivating e-books, handpicked for every curious mind."
      keywords="e-books, digital books, online e-books, browse books"
      path="/Ebooks"
      pageType="CollectionPage"
      noIndex={loading || Boolean(error)}
      structuredData={[
        {
          "@type": "ItemList",
          name: "ZYORA E-Books",
          numberOfItems: products.length,
          itemListElement: products.map((book, index) => {
            const title = book.title || "Untitled eBook";
            const imagePath =
              book.coverImage || book.images?.find((image) => image.url)?.url;
            const imageUrl = resolveImageUrl(imagePath);

            return {
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "Book",
                name: title,
                url: `${SITE_URL}/Ebooks/${slugify(book.title)}`,
                ...(book.author
                  ? { author: { "@type": "Person", name: book.author } }
                  : {}),
                ...(imageUrl ? { image: imageUrl } : {}),
              },
            };
          }),
        },
      ]}
    />
  );

  if (loading) {
    return (
      <div className="ebooks_list">
        {pageSEO}
        <h1>E-Books</h1>
        <p className="ebooks_state" role="status">
          Loading eBooks…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ebooks_list">
        {pageSEO}
        <h1>E-Books</h1>
        <p className="ebooks_state ebooks_error" role="alert">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div className="ebooks_list">
      {pageSEO}
      <header data-aos="fade-up" data-aos-anchor-placement="top-bottom">
        <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          <h1 data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            E-Books
          </h1>
          <p data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            Discover your next favourite read from our collection of captivating
            e-books, handpicked for every curious mind.
          </p>
          <span data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            {products.length} E-Books
          </span>
        </div>
        <label
          className="ebooks_sort"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <span>Sort by</span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="a-z">A-Z</option>
            <option value="z-a">Z-A</option>
            <option value="new-old">Date New-Old</option>
            <option value="old-new">Date Old to New</option>
            <option value="price-high-low">Price High - Low</option>
            <option value="price-low-high">Price Low - High</option>
          </select>
        </label>
        {/* <label>
          <input type="text" placeholder="search" />
        </label> */}
      </header>
      {products.length === 0 ? (
        <p className="ebooks_state">No eBooks are available yet.</p>
      ) : (
        <div className="topbooks__grid">
          {sortedProducts.map((book) => {
            const title = book.title || "Untitled eBook";
            const imagePath =
              book.coverImage || book.images?.find((image) => image.url)?.url;
            const imageUrl = resolveImageUrl(imagePath);
            const imageAlt =
              book.images?.find((image) => image.url === imagePath)?.altText ||
              `${title} cover`;
            const price = formatPrice(book.price ?? book.variants?.[0]?.price);
            const originalPrice = formatPrice(
              book.compareAtPrice ?? book.variants?.[0]?.compareAtPrice,
            );

            return (
              <article
                className="topbook-card book-hover"
                key={book._id || book.handle}
                onClick={() => navigate(`/Ebooks/${slugify(book.title)}`)}
                data-aos="fade-up"
                data-aos-anchor-placement="top-bottom"
              >
                {book.status === "active" && book.published === true && (
                  <span className="sale_tag">Sale</span>
                )}
                <div className="topbook-card__artwork">
                  <BookCover
                    src={imageUrl}
                    rotate={0}
                    hoverRotate={4}
                    width={152}
                    placeholder="linear-gradient(145deg, #ffb347 0%, #ff7043 52%, #030164 100%)"
                    alt={imageAlt}
                  />
                </div>

                <div className="topbook-card__details">
                  <p className="topbook-card__author">
                    By {book.author || "Unknown author"}
                  </p>
                  <h2 className="topbook-card__title">{title}</h2>
                  <div className="topbook-card__purchase">
                    <p className="topbook-card__price">
                      {price || "Price unavailable"}
                      {originalPrice && <span>{originalPrice}</span>}
                    </p>
                    <button
                      className="topbook-card__add"
                      type="button"
                      aria-label={`Add ${title} to cart`}
                      onClick={(event) => {
                        event.stopPropagation();
                        addToCart(book);
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14" />
                        <path d="M12 5v14" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Ebooks;
