import "./Cart.css";
import BookCover from "../Home/BookCover/BookCover";
import { useCart } from "../context/CartContext";
import { slugify } from "../utils/slugify.js";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useState } from "react";
import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";
// import empty from "../assets/Images/empty_cart.gif";
import EmptyCart from "./EmptyCart.jsx";
import { trackPurchase } from "../analytics.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://apiebooks.zyoraecom.in"
).replace(/\/$/, "");

const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Cart = () => {
  const navigate = useNavigate();
  const [name, setName] = useState();
  const [email, setEmail] = useState();
  const [number, setNumber] = useState();
  const {
    cartData,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCart();
  const subtotal = cartData.reduce(
    (total, item) => total + (Number(item.price) || 0) * item.quantity,
    0,
  );

  const paymentCheckout = async () => {
    if (cartData.length === 0) return;

    try {
      // Load Razorpay SDK
      const loaded = await loadRazorpay();

      if (!loaded) {
        alert("Unable to load Razorpay.");
        return;
      }

      const randomNumber = Math.floor(Math.random() * 900) + 100;
      const orderID = `ZYA_EBK_ORD_${randomNumber}`;

      const checkoutData = {
        items: cartData.map((item) => ({
          productId: item._id,
          title: item.title,
          author: item.author,
          price: Number(item.price) || 0,
          compareAtPrice: Number(item.compareAtPrice) || 0,
          quantity: item.quantity,
          total: (Number(item.price) || 0) * item.quantity,
          coverImage: item.coverImage,
          fileKey: item.fileKey,
        })),
        name,
        email,
        number,
        orderID,
        subtotal,
        totalItems: cartData.reduce((total, item) => total + item.quantity, 0),
        totalProducts: cartData.length,
      };

      // Create order on backend
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/order`,
        checkoutData,
      );

      const { razorpayOrder, key } = response.data;

      // Razorpay checkout configuration
      const options = {
        key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "ZYORA E-Books",
        description: "eBook Purchase",
        order_id: razorpayOrder.id,

        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await axios.post(
              `${import.meta.env.VITE_API_URL}/api/order/verify`,
              paymentResponse,
            );
            const verifiedOrder = verifyResponse.data?.order;

            if (
              !verifyResponse.data?.success ||
              !verifiedOrder ||
              !Array.isArray(verifiedOrder.items) ||
              !Number.isFinite(verifiedOrder.subtotal) ||
              !Number.isFinite(verifiedOrder.totalItems)
            ) {
              throw new Error(
                "Payment verification response is missing order details.",
              );
            }
            try {
              trackPurchase({
                id:
                  verifyResponse.data.orderID ||
                  paymentResponse.razorpay_payment_id,
                total: verifiedOrder.subtotal,
                items: verifiedOrder.items,
              });
            } catch (trackingError) {
              console.error("Purchase tracking failed:", trackingError);
            }
            clearCart();
            navigate("/payment_success", {
              state: {
                order: {
                  email: verifyResponse.data.email,
                  orderID: verifyResponse.data.orderID,
                  paymentId:
                    verifyResponse.data.paymentId ||
                    paymentResponse.razorpay_payment_id,
                  amount: verifiedOrder.subtotal,
                  currency: verifiedOrder.currency || razorpayOrder.currency,
                  totalItems: verifiedOrder.totalItems,
                  items: verifiedOrder.items.map(({ title, quantity }) => ({
                    title,
                    quantity,
                  })),
                },
              },
            });
          } catch (error) {
            console.error(
              "Verification Error:",
              error.response?.data || error.message,
            );

            toast.error("Payment verification failed");
          }
        },
        theme: {
          color: "#030164",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (response) => {
        toast.error("Payment Failed");
        console.error("Payment Failed:", response.error);
      });
      razorpay.open();
    } catch (error) {
      toast.error("Checkout Error");
      console.error("Checkout Error:", error.response?.data || error.message);
    }
  };

  const resolveImageUrl = (imagePath) => {
    if (!imagePath) return "";
    if (/^https?:\/\//i.test(imagePath)) return imagePath;
    return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
  };

  return (
    <div className="cart">
      <div
        className="cart_head"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        <h1 data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          Your Cart
        </h1>
        <p data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          Everything you love, all in one place. Review your selected books and
          get ready for your next great read.
        </p>
      </div>
      <section
        className="cart_section"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        {cartData.length === 0 ? (
          // <p className="cart_empty" role="status">
          //   Cart is empty
          // </p>
          <div
            className="cart_img_div"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            {/* <img className="empty_cart" src={empty} alt="empty cart" /> */}
            <EmptyCart width={320} />
          </div>
        ) : (
          <>
            <div
              className="cart_product"
              data-aos="fade-up"
              data-aos-anchor-placement="top-bottom"
            >
              {cartData.map((data, index) => {
                const imagePath =
                  data.coverImage ||
                  data.images?.find((image) => image.url)?.url;
                const imageUrl = resolveImageUrl(imagePath);
                return (
                  <section key={data._id || index} className="cart_list_data">
                    <div
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(`/Ebooks/${slugify(data.title)}`)}
                    >
                      <BookCover
                        src={imageUrl}
                        rotate={0}
                        hoverRotate={4}
                        width={112}
                        openAngle={50}
                      />
                    </div>
                    <div className="cart_details_list">
                      <span>{data.author}</span>
                      <h1>{data.title}</h1>
                      <p>
                        ${(Number(data.price) || 0) * data.quantity}
                        {data.compareAtPrice != null && (
                          <span>
                            $
                            {(Number(data.compareAtPrice) || 0) * data.quantity}
                          </span>
                        )}
                      </p>
                      <div className="adjust_cart">
                        <button
                          type="button"
                          aria-label={`Decrease ${data.title} quantity`}
                          disabled={data.quantity <= 1}
                          onClick={() => decreaseQuantity(index)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-minus preview-icon"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14" />
                          </svg>
                        </button>
                        <span>{data.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${data.title} quantity`}
                          onClick={() => increaseQuantity(index)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-plus preview-icon"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14" />
                            <path d="M12 5v14" />
                          </svg>
                        </button>
                      </div>
                      <button
                        className="remove_cart"
                        type="button"
                        onClick={() => removeFromCart(data._id)}
                      >
                        remove
                      </button>
                    </div>
                  </section>
                );
              })}
            </div>
            <div
              className="checkout"
              data-aos="fade-up"
              data-aos-anchor-placement="top-bottom"
            >
              <h1>Let us know you 🫰🏻</h1>
              <form>
                <div>
                  <span>Name *</span>
                  <input
                    type="text"
                    required
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <span>Email *</span>
                  <input
                    type="text"
                    required
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email id"
                  />
                </div>
                <div>
                  <span>Whatsapp number / Viber number *</span>
                  <PhoneInput
                    defaultCountry="US"
                    placeholder="Enter phone whatsapp number / viber number"
                    required
                    value={number}
                    onChange={setNumber}
                  />
                  {/* <input
                    type="text"
                    required
                    onChange={(e) => setNumber(e.target.value)}
                    placeholder="eg: +1 012-555-0123"
                  /> */}
                </div>
              </form>
              <h1>Order summary</h1>
              <p>
                Subtotal <strong>${subtotal.toFixed(2)}</strong>
              </p>
              <span>
                Taxes and discounts are calculated at checkout. Download links
                are available after payment.
              </span>
              <button onClick={() => paymentCheckout()}>Checkout</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default Cart;
