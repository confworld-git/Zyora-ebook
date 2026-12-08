import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./Topbooks.css";
import BookCover from "../BookCover/BookCover";
import { useProducts } from "../../context/ProductContext";
import { slugify } from "../../utils/slugify";
import { useCart } from "../../context/CartContext.jsx";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const getProductCreatedAt = (book) => {
  const date = Date.parse(book.createdAt || book.created_at || "");
  if (Number.isFinite(date)) return date;

  const id = String(book._id || "");
  return /^[\da-f]{24}$/i.test(id)
    ? Number.parseInt(id.slice(0, 8), 16) * 1000
    : 0;
};

const getPrice = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const price = Number(value);
  return Number.isFinite(price) ? price : null;
};

const formatPrice = (value) => {
  const price = getPrice(value);
  if (price === null) return "";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
};

const resolveImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const Topbooks = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products, loading, error } = useProducts();
  const recentBooks = useMemo(
    () =>
      products
        .filter((book) => book.status === "active" && book.published === true)
        .sort(
          (first, second) =>
            getProductCreatedAt(second) - getProductCreatedAt(first) ||
            String(second._id || "").localeCompare(String(first._id || "")),
        )
        .slice(0, 10),
    [products],
  );

  return (
    <section
      className="topbooks"
      aria-labelledby="topbooks-title"
      data-aos="fade-up"
      data-aos-anchor-placement="top-bottom"
    >
      <header className="topbooks__header">
        <h1
          className="home_head_title"
          id="topbooks-title"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          New ebooks
        </h1>
        <p
          className="home_head_subtitle"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          Explore the newest additions to our collection.
        </p>
      </header>

      {loading ? (
        <p className="topbooks__state" role="status">
          Loading recent books…
        </p>
      ) : error ? (
        <p className="topbooks__state topbooks__error" role="alert">
          {error}
        </p>
      ) : recentBooks.length === 0 ? (
        <p className="topbooks__state">
          No recently published books are available yet.
        </p>
      ) : (
        <div
          className="topbooks__grid"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          {recentBooks.map((book) => {
            const title = book.title || "Untitled eBook";
            const imagePath =
              book.coverImage || book.images?.find((image) => image.url)?.url;
            const imageUrl = resolveImageUrl(imagePath);
            const priceValue = getPrice(
              book.price ?? book.variants?.[0]?.price,
            );
            const compareAtPriceValue = getPrice(
              book.compareAtPrice ?? book.variants?.[0]?.compareAtPrice,
            );
            const isOnSale =
              priceValue !== null &&
              compareAtPriceValue !== null &&
              compareAtPriceValue > priceValue;

            return (
              <article
                className="topbook-card book-hover"
                key={book._id || book.handle}
                onClick={() => navigate(`/Ebooks/${slugify(book.title)}`)}
              >
                {isOnSale && <span className="sale_tag">Sale</span>}
                <div className="topbook-card__artwork">
                  <BookCover
                    src={imageUrl}
                    rotate={0}
                    hoverRotate={4}
                    width={132}
                    placeholder="linear-gradient(145deg, #ffb347 0%, #ff7043 52%, #030164 100%)"
                    alt={
                      book.images?.find((image) => image.url === imagePath)
                        ?.altText || `${title} cover`
                    }
                  />
                </div>

                <div className="topbook-card__details">
                  <p className="topbook-card__author">
                    By {book.author || "Unknown author"}
                  </p>
                  <h2 className="topbook-card__title">{title}</h2>
                  <div className="topbook-card__purchase">
                    <p className="topbook-card__price">
                      {formatPrice(priceValue) || "Price unavailable"}
                      {isOnSale && (
                        <span>{formatPrice(compareAtPriceValue)}</span>
                      )}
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
    </section>
  );
};

export default Topbooks;
