import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./EbookDetail.css";
import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";
import { slugify } from "../utils/slugify";
import BookCover from "../Home/BookCover/BookCover";
import SEO, { SITE_URL } from "../SEO.jsx";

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

const getDescriptionText = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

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
      <>
        <SEO
          title={
            slug
              ? `${slug
                  .split("-")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")} E-Book`
              : "E-Book Details"
          }
          description="Discover digital e-books at ZYORA E-Books."
          path={`/Ebooks/${slug}`}
          noIndex
        />
        <main className="ebook-detail">
          <p className="ebook-detail__state" role="status">
            Loading e-book…
          </p>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <SEO
          title="E-Book Not Available"
          description="This e-book is currently unavailable at ZYORA E-Books."
          path={`/Ebooks/${slug}`}
          noIndex
        />
        <main className="ebook-detail">
          <p
            className="ebook-detail__state ebook-detail__state--error"
            role="alert"
          >
            {error}
          </p>
        </main>
      </>
    );
  }

  if (!book) {
    return (
      <>
        <SEO
          title="E-Book Not Found"
          description="This e-book could not be found at ZYORA E-Books."
          path={`/Ebooks/${slug}`}
          noIndex
        />
        <main className="ebook-detail">
          <p className="ebook-detail__state">This e-book could not be found.</p>
        </main>
      </>
    );
  }

  const title = book.title || "Untitled e-book";
  const imagePath =
    book.coverImage || book.images?.find((image) => image.url)?.url;
  const price = getPrice(book.price ?? book.variants?.[0]?.price);
  const description =
    book.seoDescription ||
    getDescriptionText(book.descriptionHtml).slice(0, 160) ||
    `Discover ${title} by ${book.author || "ZYORA"} as a digital e-book.`;
  const pagePath = `/Ebooks/${slugify(title)}`;
  const imageUrl = resolveImageUrl(imagePath);
  const compareAtPrice = getPrice(
    book.compareAtPrice ?? book.variants?.[0]?.compareAtPrice,
  );
  const isOnSale =
    price !== null && compareAtPrice !== null && compareAtPrice > price;
  const bookSchema = {
    "@type": ["Book", "Product"],
    "@id": `${SITE_URL}${pagePath}#book`,
    name: title,
    url: `${SITE_URL}${pagePath}`,
    description,
    image: imageUrl || undefined,
    author: book.author
      ? {
          "@type": "Person",
          name: book.author,
        }
      : undefined,
    bookFormat: "https://schema.org/EBook",
    genre: book.category || undefined,
    inLanguage: book.language || undefined,
    offers:
      price === null
        ? undefined
        : {
            "@type": "Offer",
            url: `${SITE_URL}${pagePath}`,
            priceCurrency: "USD",
            price,
          },
  };
  // const descriptionHtml = book.descriptionHtml;
  const addBookToCart = () => addToCart(book);
  const buyNow = () => {
    addBookToCart();
    navigate("/cart");
  };

  return (
    <main className="ebook-detail">
      <SEO
        title={book.seoTitle || `${title} eBook by ${book.author || "ZYORA"}`}
        description={description}
        keywords={[title, book.author, book.category, "e-book"]
          .filter(Boolean)
          .join(", ")}
        path={pagePath}
        image={imageUrl || undefined}
        pageType="ItemPage"
        structuredData={[bookSchema]}
      />
      <nav
        className="ebook-detail__breadcrumb"
        aria-label="Breadcrumb"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        <button type="button" onClick={() => navigate("/")}>
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button type="button" onClick={() => navigate("/Ebooks")}>
          E-books
        </button>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <section
        className="ebook-detail__panel"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        <div
          className="ebook-detail__visual"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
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

        <div
          className="ebook-detail__content"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <p
            className="ebook-detail__author"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            By {book.author || "Unknown author"}
          </p>
          <h1 data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            {title}
          </h1>
          {/* <p className="ebook-detail__intro">
            Find your next favourite read in our carefully selected e-book
            collection.
          </p> */}

          <div
            className="ebook-detail__price"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            <strong>{formatPrice(price)}</strong>
            {isOnSale && <del>{formatPrice(compareAtPrice)}</del>}
          </div>

          <div
            className="ebook-detail__features"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-monitor-smartphone preview-icon"
              >
                <path d="M10 14v4" />
                <path d="M18 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7" />
                <path d="M7 18h4" />
                <rect x="15" y="9" width="7" height="12" rx="2" />
              </svg>
              Instant digital access
            </span>
            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-heart preview-icon"
              >
                <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
              </svg>
              Read on your favourite device
            </span>
            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-shield-check preview-icon"
              >
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              Secure checkout
            </span>
            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-folder-down preview-icon"
              >
                <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                <path d="M12 10v6" />
                <path d="m15 13-3 3-3-3" />
              </svg>
              Digital download
            </span>
          </div>

          <div
            className="ebook-detail__actions"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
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
          <div
            className="book_about_section"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            <details>
              <summary>
                About this ebook
                <span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="lucide lucide-plus preview-icon"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                  </svg>
                </span>
              </summary>
              <p dangerouslySetInnerHTML={{ __html: book.descriptionHtml }} />
            </details>
            <br />
            <details>
              <summary>
                Ebook details
                <span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="lucide lucide-plus preview-icon"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                  </svg>
                </span>
              </summary>
              <div>Author: {book.author}</div>
              <div>Language: {book.language}</div>
              <div>Category: {book.category}</div>
            </details>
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
