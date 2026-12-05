import "./Dashboard.css";
import ContactData from "./contactData/ContactData";
import AddProduct from "./addProduct/addProduct";
import ProductData from "./productData/productData";
import { useEffect, useState } from "react";
import Orders from "./orders/Orders";
import { useNavigate } from "react-router-dom";
import adminApi from "../utils/adminApi.js";

const navigationItems = [
  { id: "overview", label: "Overview" },
  { id: "contacts", label: "Contacts" },
  { id: "products", label: "E-Books" },
  { id: "addebook", label: "Add E-Book" },
  { id: "orders", label: "Orders" },
];

const DashboardOverview = ({ onNavigate }) => (
  <section className="dashboard-page-placeholder">
    <h2>Dashboard overview</h2>
    <p>Choose an area to manage your store.</p>
    <div className="dashboard-shortcuts">
      <button type="button" onClick={() => onNavigate("contacts")}>
        Manage contacts <span aria-hidden="true">↗</span>
      </button>
      <button type="button" onClick={() => onNavigate("products")}>
        Add a product <span aria-hidden="true">↗</span>
      </button>
    </div>
  </section>
);

const Dashboard = () => {
  const [activePage, setActivePage] = useState("contacts");
  const [logoutError, setLogoutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setSigningOut(true);
    setLogoutError("");

    try {
      await adminApi.post("/auth/logout");
      navigate("/Login", { replace: true });
    } catch (error) {
      console.error("Error signing out admin:", error);
      setLogoutError("Unable to sign out. Please try again.");
    } finally {
      setSigningOut(false);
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
        {activePage === "addebook" && <AddProduct />}
        {activePage === "orders" && <Orders />}
      </section>
    </div>
  );
};

export default Dashboard;
