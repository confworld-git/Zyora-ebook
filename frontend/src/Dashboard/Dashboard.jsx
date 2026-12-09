import "./Dashboard.css";
import ContactData from "./contactData/ContactData";
import AddProduct from "./addProduct/addProduct";
import ProductData from "./productData/productData";
import { useEffect, useState } from "react";
import Orders from "./orders/Orders";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import adminApi from "../utils/adminApi.js";

const navigationItems = [
  { id: "overview", label: "Overview" },
  { id: "contacts", label: "Contacts" },
  { id: "products", label: "E-Books" },
  { id: "orders", label: "Orders" },
  { id: "addebook", label: "Add E-Book" },
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(amount);

const DashboardOverview = ({ onNavigate }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      try {
        const [productsResponse, ordersResponse, contactsResponse] =
          await Promise.all([
            adminApi.get("/products/admin"),
            adminApi.get("/order"),
            adminApi.get("/contact/contactList"),
          ]);
        const products = productsResponse.data.data;
        const orders = ordersResponse.data.data;
        const contacts = contactsResponse.data.data;

        if (
          !Array.isArray(products) ||
          !Array.isArray(orders) ||
          !Array.isArray(contacts)
        ) {
          throw new Error("The server returned invalid dashboard data.");
        }

        const paidOrders = orders.filter(
          (order) => order.paymentStatus === "paid",
        );
        const revenue = paidOrders.reduce(
          (total, order) => total + Number(order.subtotal),
          0,
        );

        if (active) {
          setStats({
            products: products.length,
            orders: orders.length,
            paidOrders: paidOrders.length,
            contacts: contacts.length,
            revenue,
          });
        }
      } catch (error) {
        console.error("Error fetching dashboard overview:", error);
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load dashboard overview.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  const overviewCards = stats
    ? [
        { label: "E-Books", value: stats.products },
        { label: "Orders", value: stats.orders },
        { label: "Paid orders", value: stats.paidOrders },
        { label: "Contact messages", value: stats.contacts },
        { label: "Paid revenue", value: formatCurrency(stats.revenue) },
      ]
    : [];

  return (
    <section className="dashboard-page-placeholder dashboard-overview">
      <header className="dashboard-overview-header">
        <div>
          <p className="dashboard-page-kicker">STORE OVERVIEW</p>
          <h2>Dashboard overview</h2>
        </div>
        <button
          className="dashboard-overview-primary"
          type="button"
          onClick={() => onNavigate("addebook")}
        >
          Add an E-Book <span aria-hidden="true">↗</span>
        </button>
      </header>

      {loading ? (
        <p className="dashboard-overview-state" role="status">
          Loading store overview…
        </p>
      ) : loadError ? (
        <p
          className="dashboard-overview-state dashboard-overview-error"
          role="alert"
        >
          {loadError}
        </p>
      ) : (
        <div className="dashboard-overview-stats">
          {overviewCards.map((card) => (
            <article className="dashboard-overview-stat" key={card.label}>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </article>
          ))}
        </div>
      )}

      <section
        className="dashboard-overview-quick-actions"
        aria-labelledby="dashboard-quick-actions-title"
      >
        <h3 id="dashboard-quick-actions-title">Quick actions</h3>
        <div className="dashboard-shortcuts">
          <button type="button" onClick={() => onNavigate("orders")}>
            Manage orders <span aria-hidden="true">↗</span>
          </button>
          <button type="button" onClick={() => onNavigate("products")}>
            Manage E-Books <span aria-hidden="true">↗</span>
          </button>
          <button type="button" onClick={() => onNavigate("contacts")}>
            View messages <span aria-hidden="true">↗</span>
          </button>
        </div>
      </section>
    </section>
  );
};

const Dashboard = () => {
  const [activePage, setActivePage] = useState("overview");
  const [logoutError, setLogoutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setSigningOut(true);
    setLogoutError("");
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/admin/logout`,
        {},
        { withCredentials: true },
      );

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  useEffect(() => {
    document.body.style.border = "0";
    return () => {
      document.body.style.border = "";
    };
  }, []);
  return (
    <div className="dashboard">
      <section className="bashboard_nav">
        <nav>
          <h1>ZYORA</h1>
          <ul>
            {navigationItems.map((item) => (
              <li key={item.id}>
                <button
                  className={
                    activePage === item.id ? "dashboard-nav-active" : ""
                  }
                  type="button"
                  aria-current={activePage === item.id ? "page" : undefined}
                  onClick={() => setActivePage(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="dashboard-session-controls">
            {logoutError && (
              <p className="dashboard-session-error" role="alert">
                {logoutError}
              </p>
            )}
            <button
              className="dashboard-signout"
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </nav>
      </section>
      <section className="dashboard_content">
        {activePage === "overview" && (
          <DashboardOverview onNavigate={setActivePage} />
        )}
        {activePage === "contacts" && <ContactData />}
        {activePage === "products" && (
          <ProductData onNavigate={setActivePage} />
        )}
        {activePage === "orders" && <Orders />}
        {activePage === "addebook" && <AddProduct />}
      </section>
    </div>
  );
};

export default Dashboard;
