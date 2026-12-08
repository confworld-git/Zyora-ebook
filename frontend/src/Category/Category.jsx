import "./Category.css";
import { useMemo } from "react";
import { useProducts } from "../context/ProductContext";
import BookCover from "../Home/BookCover/BookCover";
import { slugify } from "../utils/slugify";
import SEO, { SITE_URL } from "../SEO.jsx";

const COLORS = [
  "#fde68a",
  "#bfdbfe",
  "#fbcfe8",
  "#bbf7d0",
  "#ddd6fe",
  "#fed7aa",
];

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

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const resolveImageUrl = (src) => {
  if (!src) return undefined;
  if (/^(https?:)?\/\//i.test(src) || src.startsWith("data:")) return src; // already absolute
  return `${API_BASE.replace(/\/$/, "")}/${src.replace(/^\//, "")}`;
};

const Category = () => {
  const { products } = useProducts();

  const categories = useMemo(() => {
    const map = new Map();

    for (const p of products) {
      const name = p.category;
      if (!name) continue;

      const entry = map.get(name) ?? { name, count: 0, recent: null };
      entry.count += 1;

      // keep only the most recent product per category
      if (
        !entry.recent ||
        new Date(p.createdAt) > new Date(entry.recent.createdAt)
      ) {
        entry.recent = p;
      }
      map.set(name, entry);
    }

    return [...map.values()].map((c, i) => ({
      name: c.name,
      count: c.count,
      color: COLORS[i % COLORS.length],
      cover: resolveImageUrl(c.recent?.coverImage),
      recentTitle: c.recent?.title,
      placeholder: c.name,
      href: `/category/${slugify(c.name)}`,
    }));
  }, [products]);

  return (
    <div className="category_page">
      <SEO
        title="Browse E-Book Categories"
        description="Explore ZYORA eBook categories to find stories, knowledge, and digital books for your interests."
        keywords="e-book categories, browse books by category, ZYORA e-books"
        path="/category"
        pageType="CollectionPage"
        structuredData={[
          {
            "@type": "ItemList",
            name: "E-Book Categories",
            numberOfItems: categories.length,
            itemListElement: categories.map((category, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "CollectionPage",
                name: category.name,
                url: `${SITE_URL}${category.href}`,
              },
            })),
          },
        ]}
      />
      <header data-aos="fade-up"
        data-aos-anchor-placement="top-bottom">
        <h1 data-aos="fade-up"
        data-aos-anchor-placement="top-bottom">Explore Our Categories</h1>
        <p data-aos="fade-up"
        data-aos-anchor-placement="top-bottom">
          Discover a world of stories, knowledge, and imagination. Browse our
          eBook collections and find your next great read.
        </p>
      </header>
      <div className="shop-cat__grid" data-aos="fade-up"
        data-aos-anchor-placement="top-bottom">
        {categories.map((c) => (
          <CategoryCard key={c.id} {...c} />
        ))}
      </div>
    </div>
  );
};

export default Category;
