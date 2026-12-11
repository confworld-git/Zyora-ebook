import { useParams, Link } from "react-router-dom";
import { useMemo } from "react";
import { slugify } from "../../utils/slugify";
import { useProducts } from "../../context/ProductContext";
import BookCover from "../../Home/BookCover/BookCover";
import { useCart } from "../../context/CartContext";
import { useNavigate } from "react-router-dom";
import SEO, { SITE_URL } from "../../SEO.jsx";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://apiebooks.zyoraecom.in"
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

const CategoryProducts = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { slug } = useParams();
  const { products } = useProducts();
  const { items, categoryName } = useMemo(() => {
    const items = products.filter((p) => slugify(p.category) === slug);
    return { items, categoryName: items[0]?.category };
  }, [products, slug]);
  const displayCategory =
    categoryName ||
    (slug || "")
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  const pagePath = `/category/${slug}`;
  const pageTitle = `${displayCategory} E-Books`;
  const pageDescription = `Browse ${items.length} ${
    items.length === 1 ? "e-book" : "e-books"
  } in the ${displayCategory} category at ZYORA.`;

  return (
    <div className="category_page">
      <SEO
        title={pageTitle}
        description={pageDescription}
        keywords={`${displayCategory} e-books, ${displayCategory} books, ZYORA`}
        path={pagePath}
        pageType="CollectionPage"
        noIndex={!categoryName}
        structuredData={[
          {
            "@type": "ItemList",
            name: `${displayCategory} E-Books`,
            numberOfItems: items.length,
            itemListElement: items.map((book, index) => {
              const bookTitle = book.title || "Untitled eBook";
              const imagePath =
                book.coverImage || book.images?.find((image) => image.url)?.url;
              const imageUrl = resolveImageUrl(imagePath);

              return {
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "Book",
                  name: bookTitle,
                  url: `${SITE_URL}/Ebooks/${slugify(bookTitle)}`,
                  ...(imageUrl ? { image: imageUrl } : {}),
                },
              };
            }),
          },
        ]}
      />
      <header data-aos="fade-up" data-aos-anchor-placement="top-bottom">
        <Link to="/category">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="lucide lucide-chevron-left preview-icon"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          All categories
        </Link>
        <h1
          id="category_solo_page"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          {categoryName}
        </h1>
        <span data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          {items.length} {items.length === 1 ? "ebook" : "ebooks"}
        </span>
      </header>

      <div
        className="topbooks__grid"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        {items.map((book) => {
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
    </div>
  );
};

export default CategoryProducts;
