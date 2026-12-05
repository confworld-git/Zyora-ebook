import { useEffect, useState } from "react";
import axios from "axios";
import "./Orders.css";

const ORDER_API = `${import.meta.env.VITE_API_URL}/api/order`;

const formatCurrency = (amount) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(value);
};

const errorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        const response = await axios.get(ORDER_API);
        if (!Array.isArray(response.data.data)) {
          throw new Error("The server returned an invalid order list.");
        }
        if (active) setOrders(response.data.data);
      } catch (error) {
        console.error("Error fetching order list:", error);
        if (active) {
          setLoadError(errorMessage(error, "Unable to load orders."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="orders-dashboard">
      <header className="orders-heading">
        <div>
          <h2>Orders</h2>
          <p>Review purchases, customer details, and payment status.</p>
        </div>
        {!loading && !loadError && (
          <div className="orders-count" aria-label={`${orders.length} orders`}>
            <span>{orders.length}</span>
            <small>{orders.length === 1 ? "order" : "orders"}</small>
          </div>
        )}
      </header>

      <section className="orders-panel" aria-label="Order details">
        {loading ? (
          <p className="orders-state" role="status">
            Loading orders…
          </p>
        ) : loadError ? (
          <p className="orders-state orders-error" role="alert">
            {loadError}
          </p>
        ) : orders.length === 0 ? (
          <p className="orders-state">
            No orders yet. Completed purchases will appear here.
          </p>
        ) : (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th scope="col">Customer</th>
                  <th scope="col">Purchase</th>
                  <th className="orders-align-right" scope="col">
                    Total
                  </th>
                  <th scope="col">Payment</th>
                  <th scope="col">Order</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <div className="orders-customer">
                        <strong>{order.orderID || "Order"}</strong>
                        <span>{order.name || "Customer not provided"}</span>
                        {order.email && (
                          <a href={`mailto:${order.email}`}>{order.email}</a>
                        )}
                        {order.number && <span>{order.number}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="orders-items">
                        {Array.isArray(order.items) && order.items.length > 0 ? (
                          order.items.map((item, index) => (
                            <div
                              className="orders-item"
                              key={`${item.productId || item.title || "item"}-${index}`}
                            >
                              <div className="orders-item-details">
                                <strong>{item.title || "Untitled item"}</strong>
                                {item.author && <span>by {item.author}</span>}
                                <small className="orders-item-price">
                                  {item.quantity ?? 0} ×{" "}
                                  {formatCurrency(item.price)}
                                </small>
                              </div>
                            </div>
                          ))
                        ) : (
                          <span>Item details unavailable</span>
                        )}
                      </div>
                    </td>
                    <td className="orders-total orders-align-right">
                      {formatCurrency(order.subtotal)}
                    </td>
                    <td>
                      <span
                        className={`orders-status orders-payment orders-status-${order.paymentStatus || "unknown"}`}
                      >
                        {order.paymentStatus || "Unknown"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`orders-status orders-status-${order.orderStatus || "unknown"}`}
                      >
                        {order.orderStatus || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Orders;
