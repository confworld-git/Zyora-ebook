import { useEffect, useState } from "react";
import adminApi from "../../utils/adminApi.js";
import "./productData.css";
import "../addProduct/addProduct.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const getProductCreatedAt = (product) => {
  const date = Date.parse(
    product.createdAt || product.created_at || product.updatedAt || "",
  );
  if (Number.isFinite(date)) return date;

  const id = String(product._id || "");
  return /^[\da-f]{24}$/i.test(id)
    ? Number.parseInt(id.slice(0, 8), 16) * 1000
    : 0;
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const slugify = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const escapeHtml = (value) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const toDescriptionHtml = (value) =>
  value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map(
      (paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`,
    )
    .join("\n");

const descriptionHtmlToText = (value) => {
  const document = new DOMParser().parseFromString(value || "", "text/html");
  return document.body.innerText || document.body.textContent || "";
};

const toCommaSeparated = (value) =>
  Array.isArray(value) ? value.join(", ") : value || "";

const resolveImageUrl = (imagePath) =>
  imagePath
    ? /^https?:\/\//i.test(imagePath)
      ? imagePath
      : `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`
    : "";

const ProductData = ({ onNavigate }) => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    if (!normalizedQuery) return true;

    return [product.title, product.category].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  });
  const sortedProducts = [...filteredProducts].sort((first, second) => {
    const dateDifference =
      getProductCreatedAt(second) - getProductCreatedAt(first);
    return (
      dateDifference ||
      String(second._id || "").localeCompare(String(first._id || ""))
    );
  });

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        const response = await adminApi.get("/products/admin");
        if (!Array.isArray(response.data.data)) {
          throw new Error("The server returned invalid product data.");
        }
        if (active) setProducts(response.data.data);
      } catch (error) {
        console.error("Error fetching products:", error);
        if (active) {
          setErrorMessage(
            error.response?.data?.message ||
              error.message ||
              "Unable to load products.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdate = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const coverFile = formData.get("coverImage");

    if (
      coverFile &&
      typeof coverFile !== "string" &&
      coverFile.size > 10 * 1024 * 1024
    ) {
      setActionError("Cover images must not exceed 10 MB.");
      return;
    }

    formData.delete("description");
    formData.set("descriptionHtml", toDescriptionHtml(description));
    formData.set("handle", slugify(title));
    formData.set("published", formData.has("published") ? "true" : "false");

    setSaving(true);
    setActionError("");
    setNotice("");

    try {
      const response = await adminApi.put(
        `/products/${editingProduct._id}`,
        formData,
      );
      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product._id === editingProduct._id ? response.data.data : product,
        ),
      );
      setEditingProduct(null);
      setNotice(response.data.message || "Product updated successfully.");
    } catch (error) {
      console.error("Error updating product:", error);
      setActionError(getErrorMessage(error, "Unable to update this product."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.title || "this product"}"?`)) return;

    setDeletingId(product._id);
    setActionError("");
    setNotice("");

    try {
      const response = await adminApi.delete(`/products/${product._id}`);
      setProducts((currentProducts) =>
        currentProducts.filter((item) => item._id !== product._id),
      );
      setNotice(response.data.message || "Product deleted successfully.");
    } catch (error) {
      console.error("Error deleting product:", error);
      setActionError(getErrorMessage(error, "Unable to delete this product."));
    } finally {
      setDeletingId("");
    }
  };

  const editingImagePath =
    editingProduct?.coverImage ||
    editingProduct?.images?.find((item) => item.url)?.url;
  const editingImageUrl = resolveImageUrl(editingImagePath);
  const editingImageAlt =
    editingProduct?.images?.find((item) => item.url === editingImagePath)
      ?.altText ||
    editingProduct?.title ||
    "Product cover";
  const ebookFileName = editingProduct?.fileKey
    ? editingProduct.fileKey.split(/[\\/]/).pop()
    : "No ebook file recorded";

  return (
    <div className="product-data">
      <header className="contact-data-heading">
        <div>
          <h2>E-Books</h2>
          <p className="contact-data-intro">
            Product information fetched from your catalog.
          </p>
        </div>
        {/* {!loading && !errorMessage && (
          <span className="product-data-count">
            <strong>{products.length}</strong>
            {products.length === 1 ? "eBook" : "eBooks"}
          </span>
        )} */}
        <button
          className="product-data-add-button"
          type="button"
          onClick={() => onNavigate("addebook")}
        >
          Add E-Book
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
        </button>
      </header>

      {!loading && !errorMessage && products.length > 0 && (
        <div className="product-data-search">
          <label htmlFor="product-data-search">
            Search e-books
          </label>
          <div className="product-data-search-control">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="product-data-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by title or category"
              autoComplete="off"
            />
            {/* {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear product search"
              >
                Clear
              </button>
            )} */}
          </div>
          {/* {normalizedQuery && (
            <p className="product-data-search-count" role="status">
              {sortedProducts.length}{" "}
              {sortedProducts.length === 1 ? "result" : "results"} found
            </p>
          )} */}
        </div>
      )}

      {actionError && !editingProduct && (
        <p className="product-data-alert" role="alert">
          {actionError}
        </p>
      )}
      {notice && (
        <p className="product-data-notice" role="status">
          {notice}
        </p>
      )}

      {loading ? (
        <p className="product-data-state" role="status">
          Loading products…
        </p>
      ) : errorMessage ? (
        <p className="product-data-state product-data-error" role="alert">
          {errorMessage}
        </p>
      ) : products.length === 0 ? (
        <p className="product-data-state">
          No products were found in the products collection.
        </p>
      ) : sortedProducts.length === 0 ? (
        <p className="product-data-state">
          No e-books match "{searchQuery.trim()}".
        </p>
      ) : (
        <div className="product-data-table-wrap">
          <table className="product-data-table">
            <thead>
              <tr>
                <th scope="col">Image</th>
                <th scope="col">Product</th>
                <th scope="col">Status</th>
                <th scope="col">Category</th>
                <th scope="col">File status</th>
                <th scope="col">Vendor</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedProducts.map((product) => {
                const imagePath =
                  product.coverImage ||
                  product.images?.find((item) => item.url)?.url;
                const image = resolveImageUrl(imagePath);
                const imageAlt =
                  product.images?.find((item) => item.url === imagePath)
                    ?.altText ||
                  product.title ||
                  "Product cover";

                return (
                  <tr key={product._id || product.handle}>
                    <td>
                      <div className="product-data-thumbnail">
                        {image ? (
                          <img src={image} alt={imageAlt} loading="lazy" />
                        ) : (
                          <span>No image</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="product-data-product-cell">
                        <strong>{product.title || "Untitled product"}</strong>
                        {product.productType && (
                          <small>{product.productType}</small>
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`product-data-status ${
                          product.status === "active" ? "is-active" : ""
                        }`}
                      >
                        {product.status || "Unknown"}
                      </span>
                    </td>
                    <td className="product-data-category">
                      {product.category || "—"}
                    </td>
                    <td>
                      <span
                        className={`product-data-status ${
                          product.fileKey ? "is-active" : ""
                        }`}
                      >
                        {product.fileKey ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="product-data-vendor">
                      {product.author || "—"}
                    </td>
                    <td>
                      <div className="product-data-actions">
                        <button
                          className="product-data-action product-data-edit"
                          type="button"
                          onClick={() => {
                            setActionError("");
                            setEditingProduct(product);
                          }}
                          disabled={!product._id || Boolean(deletingId)}
                        >
                          Edit
                        </button>
                        <button
                          className="product-data-action product-data-delete"
                          type="button"
                          onClick={() => handleDelete(product)}
                          disabled={
                            !product._id || deletingId === product._id || saving
                          }
                        >
                          {deletingId === product._id ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editingProduct && (
        <div
          className="product-data-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setEditingProduct(null);
              setActionError("");
            }
          }}
        >
          <section
            className="product-data-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-title"
          >
            <div className="product-data-dialog-heading">
              <div>
                <h3 id="edit-product-title">Edit eBook</h3>
              </div>
              <button
                className="product-data-close"
                type="button"
                aria-label="Close edit form"
                onClick={() => {
                  setEditingProduct(null);
                  setActionError("");
                }}
                disabled={saving}
              >
                ×
              </button>
            </div>

            {actionError && (
              <p className="product-data-alert" role="alert">
                {actionError}
              </p>
            )}

            <form
              className="add-products-form product-data-edit-form"
              onSubmit={handleUpdate}
            >
              <input
                name="productType"
                type="hidden"
                value={editingProduct.productType || "Digital Book"}
              />
              <input
                name="sku"
                type="hidden"
                value={editingProduct.variants?.[0]?.sku || ""}
              />
              <div className="add-products-main">
                <section className="add-products-card">
                  <div className="add-products-section-heading">
                    <span>01</span>
                    <div>
                      <h3>Book information</h3>
                    </div>
                  </div>
                  <div className="add-products-fields">
                    <label className="add-products-field">
                      Book title
                      <input
                        name="title"
                        type="text"
                        defaultValue={editingProduct.title || ""}
                        placeholder="e.g. Spoiler"
                        required
                      />
                    </label>
                    <label className="add-products-field">
                      Author / vendor
                      <input
                        name="author"
                        type="text"
                        defaultValue={editingProduct.author || ""}
                        placeholder="Author name"
                        required
                      />
                    </label>
                    <label className="add-products-field add-products-field-wide">
                      Category
                      <input
                        name="category"
                        type="text"
                        defaultValue={editingProduct.category || ""}
                        placeholder="Fiction, Non-fiction, Romance, Thriller"
                        required
                      />
                    </label>
                    <label className="add-products-field add-products-field-wide">
                      Description
                      <textarea
                        name="description"
                        rows="7"
                        defaultValue={descriptionHtmlToText(
                          editingProduct.descriptionHtml,
                        )}
                        placeholder="Write the book description. Separate paragraphs with a blank line."
                        required
                      />
                    </label>
                  </div>
                </section>

                <section className="add-products-card">
                  <div className="add-products-section-heading">
                    <span>02</span>
                    <div>
                      <h3>Cover and file</h3>
                    </div>
                  </div>
                  <div className="add-products-fields">
                    {editingImageUrl && (
                      <div className="product-data-current-cover">
                        <img src={editingImageUrl} alt={editingImageAlt} />
                        <span>Current cover</span>
                      </div>
                    )}
                    <label className="add-products-field add-products-field-wide">
                      Replace cover image
                      <input
                        name="coverImage"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      />
                      <small>
                        Leave blank to keep the current cover. JPG, PNG, or WebP
                        up to 10 MB.
                      </small>
                    </label>
                    <label className="add-products-field add-products-field-wide">
                      Image alt text
                      <input
                        name="imageAlt"
                        type="text"
                        defaultValue={
                          editingProduct.images?.find(
                            (item) => item.url === editingImagePath,
                          )?.altText || ""
                        }
                        placeholder="Describe the cover image"
                      />
                    </label>
                    <div className="product-data-current-file">
                      Current ebook file: <strong>{ebookFileName}</strong>
                    </div>
                    <label className="add-products-field add-products-field-wide">
                      Replace ebook file
                      <input
                        name="ebookFile"
                        type="file"
                        accept=".pdf,.epub,application/pdf,application/epub+zip"
                      />
                      <small>
                        Leave blank to keep the current file. PDF or EPUB up to
                        50 MB.
                      </small>
                    </label>
                  </div>
                </section>

                <section className="add-products-card">
                  <div className="add-products-section-heading">
                    <span>03</span>
                    <div>
                      <h3>Meta data</h3>
                    </div>
                  </div>
                  <div className="add-products-fields">
                    <label className="add-products-field">
                      Genres
                      <input
                        name="genres"
                        type="text"
                        defaultValue={toCommaSeparated(editingProduct.genres)}
                        placeholder="thriller-suspense, romance"
                      />
                      <small>Separate values with commas.</small>
                    </label>
                    <label className="add-products-field">
                      Tags
                      <input
                        name="tags"
                        type="text"
                        defaultValue={toCommaSeparated(editingProduct.tags)}
                        placeholder="thriller, mystery, novella"
                      />
                      <small>Separate values with commas.</small>
                    </label>
                    <label className="add-products-field">
                      Language
                      <input
                        name="language"
                        type="text"
                        defaultValue={editingProduct.language || ""}
                      />
                    </label>
                    <label className="add-products-field">
                      SEO title
                      <input
                        name="seoTitle"
                        type="text"
                        defaultValue={editingProduct.seoTitle || ""}
                        placeholder="SEO title"
                      />
                    </label>
                    <label className="add-products-field add-products-field-wide">
                      SEO description
                      <textarea
                        name="seoDescription"
                        rows="3"
                        defaultValue={editingProduct.seoDescription || ""}
                        placeholder="SEO description"
                      />
                    </label>
                  </div>
                </section>
              </div>

              <aside className="add-products-sidebar">
                <section className="add-products-card">
                  <div className="add-products-section-heading">
                    <span>04</span>
                    <div>
                      <h3>Pricing</h3>
                    </div>
                  </div>
                  <div className="add-products-fields">
                    <label className="add-products-field">
                      Price
                      <input
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={
                          editingProduct.price ??
                          editingProduct.variants?.[0]?.price ??
                          ""
                        }
                        required
                      />
                    </label>
                    <label className="add-products-field">
                      Compare-at price
                      <input
                        name="compareAtPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={
                          editingProduct.compareAtPrice ??
                          editingProduct.variants?.[0]?.compareAtPrice ??
                          ""
                        }
                      />
                    </label>
                  </div>
                </section>

                <section className="add-products-card">
                  <div className="add-products-section-heading">
                    <span>05</span>
                    <div>
                      <h3>Publishing</h3>
                    </div>
                  </div>
                  <div className="add-products-fields">
                    <label className="add-products-field">
                      Status
                      <select
                        name="status"
                        defaultValue={
                          editingProduct.status === "active"
                            ? "active"
                            : "draft"
                        }
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                      </select>
                    </label>
                    <label className="add-products-published">
                      <input
                        name="published"
                        type="checkbox"
                        defaultChecked={Boolean(editingProduct.published)}
                      />
                      <span>
                        <strong>Publish this eBook</strong>
                        <small>Make it visible in your catalog.</small>
                      </span>
                    </label>
                  </div>
                </section>

                <div className="product-data-edit-actions">
                  <button
                    className="product-data-cancel"
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setActionError("");
                    }}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    className="add-products-submit"
                    type="submit"
                    disabled={saving}
                  >
                    {saving ? "Saving…" : "Save changes"}
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </aside>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default ProductData;
