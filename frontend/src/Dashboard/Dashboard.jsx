import "./Dashboard.css";
import ContactData from "./contactData/ContactData";
import AddProduct from "./addProduct/addProduct";
import ProductData from "./productData/productData";
import { useEffect, useState } from "react";
import Setting from "./setting/Setting";

const navigationItems = [
  { id: "overview", label: "Overview" },
  { id: "contacts", label: "Contacts" },
  { id: "products", label: "E-Books" },
  { id: "addebook", label: "Add E-Book" },
  { id: "settings", label: "Settings" },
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
        {activePage === "settings" && <Setting />}
      </section>
    </div>
  );
};

export default Dashboard;
