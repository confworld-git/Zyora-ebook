import { createContext, useContext, useEffect, useState, useCallback } from "react";

const ProductContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || "https://apiebooks.zyoraecom.in";

export function ProductProvider({ children, initialProducts }) {
  const hasInitialProducts = Array.isArray(initialProducts);
  const [products, setProducts] = useState(initialProducts || []);
  const [loading, setLoading] = useState(!hasInitialProducts);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_URL}/api/products`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to fetch products");
      }
      setProducts(json.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasInitialProducts) return;
    fetchProducts();
  }, [fetchProducts, hasInitialProducts]);

  const getProductById = (id) => products.find((p) => p._id === id);

  return (
    <ProductContext.Provider
      value={{ products, loading, error, refetch: fetchProducts, getProductById }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error("useProducts must be used inside <ProductProvider>");
  return ctx;
}