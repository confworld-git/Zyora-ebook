import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./EbookDetail.css";
import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";
import { slugify } from "../utils/slugify";
import BookCover from "../Home/BookCover/BookCover";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const resolveImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const getPrice = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const price = Number(value);
  return Number.isFinite(price) ? price : null;
};

const formatPrice = (value) => {
  if (value === null) return "Price unavailable";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
};

const EbookDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, loading, error } = useProducts();
  const { addToCart } = useCart();
  const book = useMemo(
    () => products.find((product) => slugify(product.title) === slug),
    [products, slug],
  );

  if (loading) {
    return (
      <main className="ebook-detail">
        <p className="ebook-detail__state" role="status">
          Loading e-book…
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="ebook-detail">
        <p
          className="ebook-detail__state ebook-detail__state--error"
          role="alert"
        >
          {error}
        </p>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="ebook-detail">
        <p className="ebook-detail__state">This e-book could not be found.</p>
      </main>
    );
  }

  const title = book.title || "Untitled e-book";
  const imagePath =
    book.coverImage || book.images?.find((image) => image.url)?.url;
  const price = getPrice(book.price ?? book.variants?.[0]?.price);
  const compareAtPrice = getPrice(
    book.compareAtPrice ?? book.variants?.[0]?.compareAtPrice,
  );
  const isOnSale =
    price !== null && compareAtPrice !== null && compareAtPrice > price;
  // const descriptionHtml = book.descriptionHtml;
  const addBookToCart = () => addToCart(book);
  const buyNow = () => {
    addBookToCart();
    navigate("/cart");
  };

  return (
    <main className="ebook-detail">
      {/* <nav className="ebook-detail__breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={() => navigate("/")}>
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button type="button" onClick={() => navigate("/Ebooks")}>
          E-books
        </button>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav> */}

      <section className="ebook-detail__panel">
        <div className="ebook-detail__visual">
          {/* {isOnSale && (
            <span className="ebook-detail__sale">Special price</span>
          )} */}
          <div className="ebook-detail__cover">
            <BookCover
              src={resolveImageUrl(imagePath)}
              alt={`${title} cover`}
              rotate={0}
              hoverRotate={4}
              openAngle={50}
              width={252}
              placeholder="linear-gradient(145deg, #ffb347 0%, #ff7043 52%, #030164 100%)"
            />
          </div>
          <p className="ebook-detail__format">
            <span aria-hidden="true">✦</span> Digital edition
          </p>
        </div>

        <div className="ebook-detail__content">
          <p className="ebook-detail__author">
            By {book.author || "Unknown author"}
          </p>
          <h1>{title}</h1>
          {/* <p className="ebook-detail__intro">
            Find your next favourite read in our carefully selected e-book
            collection.
          </p> */}

          <div className="ebook-detail__price">
            <strong>{formatPrice(price)}</strong>
            {isOnSale && <del>{formatPrice(compareAtPrice)}</del>}
          </div>

          <div className="ebook-detail__features">
            <span>Instant digital access</span>
            <span>Read on your favourite device</span>
            <span>Secure checkout</span>
            <span>Digital download</span>
          </div>

          <div className="ebook-detail__actions">
            <button
              className="ebook-detail__button ebook-detail__button--primary"
              type="button"
              onClick={addBookToCart}
            >
              Add to cart
            </button>
            <button
              className="ebook-detail__button ebook-detail__button--secondary"
              type="button"
              onClick={buyNow}
            >
              Buy now
            </button>
          </div>
          <div className="book_about_section">
            <h1>About this ebook</h1>
            <p dangerouslySetInnerHTML={{ __html: book.descriptionHtml }} />
          </div>
        </div>
      </section>
      {/* <div>
        <h1>About this ebook</h1>
        <div dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
      </div> */}
    </main>
  );
};

export default EbookDetail;
