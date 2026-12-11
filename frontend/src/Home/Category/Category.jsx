import "./Category.css";
import BookCover from "../BookCover/BookCover.jsx";
import { useProducts } from "../../context/ProductContext";
import { slugify } from "../../utils/slugify.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const CATEGORIES = [
  {
    id: "Fiction",
    name: "Fiction",
    color: "#FFD166",
    cover: null,
    placeholder: "linear-gradient(160deg, #FF6B6B, #FF8E53 60%, #FFD166)",
  },
  {
    id: "Non fiction",
    name: "Non fiction",
    color: "#5EEAD4",
    cover: null,
    placeholder: "linear-gradient(160deg, #06B6D4, #14B8A6 60%, #5EEAD4)",
  },
  {
    id: "Education",
    name: "Education",
    color: "#A5B4FC",
    cover: null,
    placeholder: "linear-gradient(160deg, #4338CA, #6366F1 60%, #A5B4FC)",
  },
  {
    id: "Lifestyle",
    name: "Lifestyle",
    color: "#F9A8D4",
    cover: null,
    placeholder: "linear-gradient(160deg, #EC4899, #F472B6 60%, #FBCFE8)",
  },
  {
    id: "Kids",
    name: "Kids",
    color: "#FDBA74",
    cover: null,
    placeholder: "linear-gradient(160deg, #F97316, #FB923C 60%, #FDBA74)",
  },
  {
    id: "Travel & Learning",
    name: "Travel & Learning",
    color: "#6EE7B7",
    cover: null,
    placeholder: "linear-gradient(160deg, #0D9488, #14B8A6 60%, #6EE7B7)",
  },
  {
    id: "Romance",
    name: "Romance",
    color: "#FDA4AF",
    cover: null,
    placeholder: "linear-gradient(160deg, #E11D48, #FB7185 60%, #FDA4AF)",
  },
];

const getCreatedAt = (book) => {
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

function CategoryCard({
  name,
  count,
  color,
  cover,
  recentTitle,
  placeholder,
  href = "#",
}) {
  return (
    <a
      className="cat-card book-hover"
      style={{ backgroundColor: color }}
      href={href}
    >
      <div className="cat-card__text">
        <h3 className="cat-card__name">{name}</h3>
        <p className="cat-card__count">
          {count} {count === 1 ? "ebook" : "ebooks"}
        </p>
      </div>
      <BookCover
        className="cat-card__book"
        src={cover}
        alt={recentTitle ? `${recentTitle} cover` : `${name} ebook cover`}
        placeholder={placeholder}
        width={130}
        variant="peek"
      />
    </a>
  );
}

const Category = ({ categories = CATEGORIES }) => {
  const { products } = useProducts();
  const visibleProducts = products.filter(
    (book) => book.status === "active" && book.published === true,
  );
  const booksByCategory = new Map();

  for (const book of visibleProducts) {
    const categoryName =
      typeof book.category === "string" ? book.category.trim() : "";
    const categorySlug = slugify(categoryName);
    if (!categorySlug) continue;

    const categoryBooks = booksByCategory.get(categorySlug) || [];
    categoryBooks.push(book);
    booksByCategory.set(categorySlug, categoryBooks);
  }

  const categoriesWithRecentBooks = Array.from(
    booksByCategory,
    ([categorySlug, categoryBooks]) => {
      categoryBooks.sort(
        (first, second) =>
          getCreatedAt(second) - getCreatedAt(first) ||
          String(second._id || "").localeCompare(String(first._id || "")),
      );
      const recentBook = categoryBooks[0];
      const category =
        categories.find(
          (item) => slugify(item.id || item.name) === categorySlug,
        ) || {};
      const coverPath =
        recentBook?.coverImage ||
        recentBook?.images?.find((image) => image.url)?.url ||
        "";

      return {
        ...category,
        id: categorySlug,
        name: category.name || categoryBooks[0].category.trim(),
        count: categoryBooks.length,
        color: category.color || "#D8E2FF",
        placeholder:
          category.placeholder ||
          "linear-gradient(160deg, #64748B, #94A3B8 60%, #CBD5E1)",
        cover: resolveImageUrl(coverPath) || null,
        recentTitle: recentBook?.title || "",
      };
    },
  )
    .sort(
      (first, second) =>
        second.count - first.count || first.name.localeCompare(second.name),
    )
    .slice(0, 4);

  return (
    <section
      className="shop-cat"
      data-aos="fade-up"
      data-aos-anchor-placement="top-bottom"
    >
      <header className="shop-cat__header">
        <div>
          <h1
            className="home_head_title"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            Shop by category
          </h1>
          <p
            className="home_head_subtitle"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            Pick a subject and start reading in minutes.
          </p>
        </div>
      </header>

      <div
        className="shop-cat__grid"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        {categoriesWithRecentBooks.map((c) => (
          <CategoryCard
            key={c.id}
            {...c}
            href={`/category/${slugify(c.name)}`}
          />
        ))}
      </div>
    </section>
  );
};

export default Category;
