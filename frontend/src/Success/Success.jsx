import "./Success.css";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const formatCurrency = (amount, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);

const Success = () => {
  const { state } = useLocation();

  useEffect(() => {
    document.body.style.border = "0";
    return () => {
      document.body.style.border = "";
    };
  }, []);

  const order = state?.order;

  return (
    <main className="success_page">
      <section className="success_card" aria-labelledby="success-title">
        <div className="success_top">
          <div className="success_icon" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <p className="success_eyebrow">ORDER CONFIRMED</p>
          <h1 id="success-title">Payment successful!</h1>
          <p className="success_message">
            Thank you for choosing Zyora. Your ebook order is confirmed and
            ready for your next great read.
          </p>
        </div>

        <div className="success_receipt">
          <div className="success_receipt_heading">
            <div>
              <span className="success_receipt_label">PAYMENT SUMMARY</span>
              <h2>Payment details</h2>
            </div>
            <span className="success_paid_badge">
              <span aria-hidden="true" />
              Paid
            </span>
          </div>

          <dl className="success_details">
            {order?.orderID && (
              <div>
                <dt>Order number</dt>
                <dd>{order.orderID}</dd>
              </div>
            )}
            {order?.paymentId && (
              <div>
                <dt>Payment ID</dt>
                <dd>{order.paymentId}</dd>
              </div>
            )}
            {Number.isFinite(order?.totalItems) && (
              <div>
                <dt>Items purchased</dt>
                <dd>
                  {order.totalItems} {order.totalItems === 1 ? "ebook" : "ebooks"}
                </dd>
              </div>
            )}
            {Number.isFinite(order?.amount) && (
              <div className="success_total">
                <dt>Total paid</dt>
                <dd>{formatCurrency(order.amount, order.currency)}</dd>
              </div>
            )}
          </dl>

          {order?.items?.length > 0 && (
            <ul className="success_items" aria-label="Purchased ebooks">
              {order.items.map((item, index) => (
                <li key={`${item.title}-${index}`}>
                  <span>{item.title}</span>
                  <span>×{item.quantity}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="success_actions">
          <Link className="success_primary_action" to="/Ebooks">
            Explore ebooks
            <span aria-hidden="true">→</span>
          </Link>
          <Link className="success_secondary_action" to="/">
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Success;
