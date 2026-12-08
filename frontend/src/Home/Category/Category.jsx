import "./Category.css";
import BookCover from "../BookCover/BookCover.jsx";
import { useProducts } from "../../context/ProductContext";
import { slugify } from "../../utils/slugify.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const CATEGORIES = [
  {
    id: "fiction",
    name: "Fiction",
    count: 0,
    color: "#FFD166",
    cover: null,
    placeholder: "linear-gradient(160deg, #FF6B6B, #FF8E53 60%, #FFD166)",
    genreAliases: [
      "thriller",
      "thriller-suspense",
      "mystery",
      "romance",
      "fantasy",
      "science-fiction",
      "horror",
      "suspense",
    ],
  },
  {
    id: "non fiction",
    name: "Non fiction",
    count: 0,
    color: "#5EEAD4",
    cover: null,
    placeholder: "linear-gradient(160deg, #06B6D4, #14B8A6 60%, #5EEAD4)",
    genreAliases: ["biography", "memoir", "self-help", "business", "history"],
  },
  {
    id: "education",
    name: "Education",
    count: 0,
    color: "#A5B4FC",
    cover: null,
    placeholder: "linear-gradient(160deg, #4338CA, #6366F1 60%, #A5B4FC)",
    genreAliases: ["educational", "textbook", "academic", "study", "learning"],
  },
  {
    id: "lifestyle",
    name: "Lifestyle",
    count: 0,
    color: "#F9A8D4",
    cover: null,
    placeholder: "linear-gradient(160deg, #EC4899, #F472B6 60%, #FBCFE8)",
    genreAliases: ["wellness", "health", "cooking", "travel", "fashion"],
  },
];

const normalizeCategoryValue = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const findCategoryByText = (value, categories) => {
  const normalizedValue = normalizeCategoryValue(value);
  if (!normalizedValue) return null;

  return (
    categories.find((category) => {
      const categoryId = normalizeCategoryValue(category.id || category.name);
      if (!categoryId) return false;
      if (categoryId === "fiction" && normalizedValue.includes("nonfiction")) {
        return false;
      }
      return normalizedValue.includes(categoryId);
    }) || null
  );
};

const getBookCategoryId = (book, categories) => {
  const explicitCategory = findCategoryByText(book.category, categories);
  if (explicitCategory) return explicitCategory.id;

  const productGenres = Array.isArray(book.genres) ? book.genres : [];
  for (const genre of productGenres) {
    const directGenreCategory = findCategoryByText(genre, categories);
    if (directGenreCategory) return directGenreCategory.id;
  }

  const genreCategory = categories.find((category) => {
    const aliases = (category.genreAliases || []).map(normalizeCategoryValue);
    return productGenres.some((genre) => {
      const normalizedGenre = normalizeCategoryValue(genre);
      return aliases.some((alias) => normalizedGenre.includes(alias));
    });
  });

  return genreCategory?.id || null;
};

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
  const categoriesWithRecentBooks = categories.map((category) => {
    const categoryBooks = visibleProducts
      .filter((book) => getBookCategoryId(book, categories) === category.id)
      .sort(
        (first, second) =>
          getCreatedAt(second) - getCreatedAt(first) ||
          String(second._id || "").localeCompare(String(first._id || "")),
      );
    const recentBook = categoryBooks[0];
    const coverPath =
      recentBook?.coverImage ||
      recentBook?.images?.find((image) => image.url)?.url ||
      "";

    return {
      ...category,
      count: categoryBooks.length,
      cover: resolveImageUrl(coverPath) || null,
      recentTitle: recentBook?.title || "",
    };
  });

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
