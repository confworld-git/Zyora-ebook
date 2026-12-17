import { createContext, useContext, useState, useEffect } from "react";
import { trackAddToCart } from "../analytics";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartData, setCartData] = useState(() => {
    if (typeof window === "undefined") return [];

    try {
      const savedCart = JSON.parse(
        window.localStorage.getItem("zyora_ebook_cart") || "[]",
      );
      if (!Array.isArray(savedCart)) {
        throw new TypeError("Saved cart data must be an array.");
      }

      return savedCart.map((item) => ({
        ...item,
        quantity: Math.max(1, Number(item.quantity) || 1),
      }));
    } catch (error) {
      console.error("Unable to read cart from localStorage:", error);
      return [];
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("zyora_ebook_cart", JSON.stringify(cartData));
    }
  }, [cartData]);

  const addToCart = (data) => {
    if (cartData.some((item) => item._id === data._id)) return;
    const quantity = Math.max(1, Number(data.quantity) || 1);

    setCartData((prev) => {
      if (prev.some((item) => item._id === data._id)) return prev;
      return [
        ...prev,
        { ...data, quantity: Math.max(1, Number(data.quantity) || 1) },
      ];
    });
    trackAddToCart(data, quantity);
  };

  const removeFromCart = (id) => {
    setCartData((prev) => prev.filter((item) => item._id !== id));
  };

  const clearCart = () => {
    setCartData([]);
  };

  const changeQuantity = (index, amount) => {
    setCartData((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              quantity: Math.max(1, (Number(item.quantity) || 1) + amount),
            }
          : item,
      ),
    );
  };

  const increaseQuantity = (index) => changeQuantity(index, 1);
  const decreaseQuantity = (index) => changeQuantity(index, -1);
  const cartCount = cartData.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartData,
        cartCount,
        addToCart,
        removeFromCart,
        clearCart,
        increaseQuantity,
        decreaseQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Custom hook
export const useCart = () => useContext(CartContext);
