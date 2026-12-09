import { useEffect, useState } from "react";
import adminApi from "../../utils/adminApi.js";
import "./Orders.css";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    if (!normalizedQuery) return true;

    return [order.orderID, order.paymentId].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  });

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        const response = await adminApi.get("/order");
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

      {!loading && !loadError && orders.length > 0 && (
        <div className="orders-search">
          <label htmlFor="orders-search">Search orders</label>
          <div className="orders-search-control">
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
              id="orders-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by order ID or payment ID"
              autoComplete="off"
            />
            {/* {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear order search"
              >
                Clear
              </button>
            )} */}
          </div>
          {/* {normalizedQuery && (
            <p className="orders-search-count" role="status">
              {filteredOrders.length}{" "}
              {filteredOrders.length === 1 ? "result" : "results"} found
            </p>
          )} */}
        </div>
      )}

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
        ) : filteredOrders.length === 0 ? (
          <p className="orders-state">
            No orders match "{searchQuery.trim()}".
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
                {filteredOrders.map((order) => (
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
                                {order.paymentId && <span>{order.paymentId}</span>}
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
