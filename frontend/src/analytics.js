const push = (data) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(data);
};

const toItem = (product, quantity = 1) => ({
  item_id: String(product._id),
  item_name: product.title || product.name,
  item_category: "eBook",
  price: Number(product.price),
  quantity,
});

export const trackViewItem = (product) => {
  push({ ecommerce: null });
  push({
    event: "view_item",
    ecommerce: {
      currency: "INR",
      value: Number(product.price),
      items: [toItem(product)],
    },
  });
};

export const trackAddToCart = (product, quantity = 1) => {
  push({ ecommerce: null });
  push({
    event: "add_to_cart",
    ecommerce: {
      currency: "INR",
      value: Number(product.price) * quantity,
      items: [toItem(product, quantity)],
    },
  });
};

export const trackBeginCheckout = (cartItems) => {
  push({ ecommerce: null });
  push({
    event: "begin_checkout",
    ecommerce: {
      currency: "INR",
      value: cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
      items: cartItems.map((i) => toItem(i, i.quantity)),
    },
  });
};

export const trackPurchase = (order) => {
  push({ ecommerce: null });
  push({
    event: "purchase",
    ecommerce: {
      transaction_id: String(order.id),
      currency: "INR",
      value: Number(order.total),
      items: order.items.map((i) => toItem(i, i.quantity)),
    },
  });
};