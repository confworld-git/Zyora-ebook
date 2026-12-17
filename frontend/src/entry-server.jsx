import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "./App.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { ProductProvider } from "./context/ProductContext.jsx";

export function renderPage(path, products) {
  let html = renderToString(
    <ProductProvider initialProducts={products}>
      <CartProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes scrollToTop={false} />
        </MemoryRouter>
      </CartProvider>
    </ProductProvider>,
  );
  // React 19 hoists Helmet-managed tags into the server-rendered output.
  const headTags = [];
  const headTagPattern =
    /^(?:\s*)(<title\b[\s\S]*?<\/title>|<meta\b[^>]*\/?>|<link\b[^>]*\/?>)/i;
  let match = html.match(headTagPattern);
  while (match) {
    headTags.push(match[1]);
    html = html.slice(match[0].length);
    match = html.match(headTagPattern);
  }

  const jsonLd = html.match(
    /<script\b(?=[^>]*\btype="application\/ld\+json")[^>]*>[\s\S]*?<\/script>/i,
  );
  if (!jsonLd) throw new Error(`Missing JSON-LD for ${path}.`);
  headTags.push(jsonLd[0]);
  html = html.replace(jsonLd[0], "");

  return { html, head: headTags.join("\n") };
}
