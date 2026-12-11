import { useEffect, useMemo, useState } from "react";
import "./Landingpage.css";
import { useProducts } from "../../context/ProductContext";
import { useNavigate } from "react-router-dom";
import { slugify } from "../../utils/slugify.js";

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

const resolveImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const Landingpage = () => {
  const navigate = useNavigate();
  const { products, loading, error } = useProducts();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const MAX_BOOKS = 12;
  const VISIBLE_BOOKS = 3;

  const recentBooks = useMemo(
    () =>
      products
        .filter((book) => book.status === "active" && book.published === true)
        .sort(
          (first, second) =>
            getProductCreatedAt(second) - getProductCreatedAt(first) ||
            String(second._id || "").localeCompare(String(first._id || "")),
        )
        .slice(0, MAX_BOOKS),
    [products],
  );

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (paused || reduce || recentBooks.length < 2) return;
    const id = setInterval(
      () => setActive((current) => (current + 1) % recentBooks.length),
      2000,
    );
    return () => clearInterval(id);
  }, [paused, recentBooks.length]);

  const activeBook = recentBooks.length ? active % recentBooks.length : 0;

  return (
    <div
      className="landing_page"
      data-aos="fade-up"
      data-aos-anchor-placement="top-bottom"
    >
      <div className="home_content">
        <h1 data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          Endless Reading Through One Digital Library
        </h1>
        <p data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          Your next favourite book is waiting. Explore a world of ebooks, enjoy
          instant access and carry your library wherever you go.
        </p>
        <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          <button onClick={() => navigate("/EBooks")}>Browse all ebooks</button>
          <button onClick={() => navigate("/category")}>See categories</button>
        </div>
      </div>

      <div
        className="books_model"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {loading ? (
          <p className="books_model__empty" role="status">
            Loading recent books…
          </p>
        ) : error ? (
          <p className="books_model__empty" role="alert">
            Recent books are unavailable.
          </p>
        ) : recentBooks.length === 0 ? (
          <p className="books_model__empty">
            Recently published books will appear here.
          </p>
        ) : (
          <div>
            {recentBooks.map((book, index) => {
              const title = book.title || "Untitled eBook";
              const imagePath =
                book.coverImage || book.images?.find((image) => image.url)?.url;
              const imageUrl = resolveImageUrl(imagePath);
              const pos =
                (index - activeBook + recentBooks.length) % recentBooks.length;
              const isVisible = pos < VISIBLE_BOOKS;
  
              return (
                <button
                  key={book._id || book.handle}
                  type="button"
                  className={`fan_book ${isVisible ? `pos-${pos}` : "pos-hidden"}`}
                  // onClick={() => setActive(index)}
                  onClick={() => navigate(`/Ebooks/${slugify(book.title)}`)}
                  aria-label={`Show ${title}`}
                  aria-hidden={!isVisible}
                  tabIndex={isVisible ? 0 : -1}
                  style={
                    imageUrl
                      ? undefined
                      : {
                          background:
                            "linear-gradient(145deg, #ffb347 0%, #ff7043 52%, #030164 100%)",
                        }
                  }
                >
                  {imageUrl ? (
                    <img src={imageUrl} alt={title} draggable="false" />
                  ) : (
                    <span className="fan_book__placeholder">{title}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Landingpage;
