import "./Cart.css";
import BookCover from "../Home/BookCover/BookCover";
import { useCart } from "../context/CartContext";
import { slugify } from "../utils/slugify.js";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const navigate = useNavigate();
  const { cartData, removeFromCart, increaseQuantity, decreaseQuantity } =
    useCart();
  const subtotal = cartData.reduce(
    (total, item) => total + (Number(item.price) || 0) * item.quantity,
    0,
  );

  return (
    <div className="cart">
      <div className="cart_head">
        <h1>Your Cart</h1>
        <p>
          Everything you love, all in one place. Review your selected books and
          get ready for your next great read.
        </p>
      </div>
      <section className="cart_section">
        {cartData.length === 0 ? (
          <p className="cart_empty" role="status">
            Cart is empty
          </p>
        ) : (
          <>
            <div className="cart_product">
              {cartData.map((data, index) => {
                return (
                  <section
                    onClick={() => navigate(`/Ebooks/${slugify(data.title)}`)}
                    key={data._id || index}
                    className="cart_list_data"
                  >
                    <div>
                      <BookCover
                        src={`http://localhost:5000${data.coverImage}`}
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
            <div className="checkout">
              <h1>Order summary</h1>
              <p>
                Subtotal <strong>${subtotal.toFixed(2)}</strong>
              </p>
              <span>
                Taxes and discounts are calculated at checkout. Download links
                are available after payment.
              </span>
              <button>Checkout</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default Cart;
