import { useState } from "react";
import axios from "axios";
import "./addProduct.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const PRODUCT_API = `${API_BASE_URL}/api/products`;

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

const AddProduct = () => {
  const [title, setTitle] = useState("");
  const [handle, setHandle] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const description = formData.get("description").trim();
    const ebookFile = formData.get("ebookFile");
    const coverFile = formData.get("coverImage");

    setErrorMessage("");
    setNotice("");
    if (!handle.trim()) {
      setErrorMessage(
        "Enter a title that can be used to create a product handle.",
      );
      return;
    }

    if (!ebookFile || typeof ebookFile === "string" || ebookFile.size === 0) {
      setErrorMessage("Choose the ebook file before submitting.");
      return;
    }

    if (
      coverFile &&
      typeof coverFile !== "string" &&
      coverFile.size > 10 * 1024 * 1024
    ) {
      setErrorMessage("Cover images must not exceed 10 MB.");
      return;
    }

    formData.delete("description");
    formData.set("descriptionHtml", toDescriptionHtml(description));
    formData.set("handle", handle.trim());
    formData.set("productType", "Digital Book");
    formData.set("published", formData.has("published") ? "true" : "false");

    setSaving(true);
    setErrorMessage("");
    setNotice("");

    try {
      const response = await axios.post(PRODUCT_API, formData);
      setNotice(response.data.message || "eBook added successfully.");
      form.reset();
      setTitle("");
      setHandle("");
    } catch (error) {
      console.error("Error adding eBook:", error);
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to add this eBook.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-products">
      <header className="contact-data-heading">
        <div>
          <h2>Add and E-Book</h2>
          <p className="contact-data-intro">
            View, manage, and organize all your customer information in one
            convenient place
          </p>
        </div>
      </header>

      {errorMessage && (
        <p className="add-products-feedback add-products-error" role="alert">
          {errorMessage}
        </p>
      )}
      {notice && (
        <p className="add-products-feedback add-products-success" role="status">
          {notice}
        </p>
      )}

      <form className="add-products-form" onSubmit={handleSubmit}>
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
                  value={title}
                  onChange={(event) => {
                    const nextTitle = event.target.value;
                    setTitle(nextTitle);
                    setHandle(slugify(nextTitle));
                  }}
                  placeholder="e.g. Spoiler"
                  required
                />
              </label>

              <label className="add-products-field">
                Author / vendor
                <input
                  name="author"
                  type="text"
                  placeholder="Author name"
                  required
                />
              </label>

              <label className="add-products-field">
                Category
                <input
                  name="category"
                  type="text"
                  placeholder="Fiction, Non-fiction, Romance, Thriller"
                  required
                />
              </label>

              <label className="add-products-field add-products-field-wide">
                Description
                <textarea
                  name="description"
                  rows="7"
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
              <label className="add-products-field add-products-field-wide">
                Upload Cover image
                <input
                  name="coverImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                />
                <small>JPG, PNG, or WebP up to 10 MB.</small>
              </label>
              <label className="add-products-field add-products-field-wide">
                Image alt text
                <input
                  name="imageAlt"
                  type="text"
                  placeholder="Describe the cover image"
                />
              </label>
              <label className="add-products-field add-products-field-wide">
                Upload ebook file
                <input
                  name="ebookFile"
                  type="file"
                  accept=".pdf,.epub,application/pdf,application/epub+zip"
                  required
                />
                <small>PDF or EPUB maximum 50 MB.</small>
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
                  placeholder="thriller-suspense, romance"
                />
                <small>Separate values with commas.</small>
              </label>
              <label className="add-products-field">
                Tags
                <input
                  name="tags"
                  type="text"
                  placeholder="thriller, mystery, novella"
                />
                <small>Separate values with commas.</small>
              </label>
              <label className="add-products-field">
                Language
                <input name="language" type="text" defaultValue="eng-english" />
              </label>
              <label className="add-products-field">
                SEO title
                <input name="seoTitle" placeholder="seo title" type="text" />
              </label>
              <label className="add-products-field">
                SEO description
                <textarea
                  name="seoDescription"
                  placeholder="seo description"
                  rows="3"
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
                  placeholder="8.00"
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
                  placeholder="15.00"
                />
              </label>
              {/* <label className="add-products-field">
                SKU
                <input name="sku" type="text" placeholder="Optional" />
              </label> */}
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
                <select name="status" defaultValue="active">
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="add-products-published">
                <input name="published" type="checkbox" defaultChecked />
                <span>
                  <strong>Publish this eBook</strong>
                  <small>Make it visible in your catalog.</small>
                </span>
              </label>
            </div>
          </section>

          <button
            className="add-products-submit"
            type="submit"
            disabled={saving}
          >
            {saving ? "Adding eBook…" : "Add eBook"}
            <span aria-hidden="true">↗</span>
          </button>
        </aside>
      </form>
    </div>
  );
};

export default AddProduct;
