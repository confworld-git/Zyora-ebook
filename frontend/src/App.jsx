import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home/Home.jsx";
import About from "./About/About.jsx";
import Contact from "./Contact/Contact.jsx";
import Cart from "./Cart/Cart.jsx";
import Dashboard from "./Dashboard/Dashboard.jsx";
import Ebooks from "./Ebooks/Ebooks.jsx";
import Layout from "./Layout.jsx";
import EbookDetail from "./EbookDetail/EbookDetail.jsx";
import Category from "./Category/Category.jsx";
import CategoryProducts from "./Category/CategoryProducts/CategoryProducts.jsx";
import Success from "./Success/Success.jsx";
import Login from "./Login/Login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Shipping from "./Policy/Shipping.jsx";
import Refund from "./Policy/Refund.jsx";
import Terms from "./Policy/Terms.jsx";
import ScrollToTop from "./ScrollToTop";

import { Toaster } from "react-hot-toast";

export function AppRoutes({ scrollToTop = true }) {
  return (
    <>
      {scrollToTop && <ScrollToTop />}
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: "13px",
            fontWeight: "500",
            fontFamily: "poppins",
            zIndex: 99999,
          },
        }}
      />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/Ebooks" element={<Ebooks />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/shipping-policy" element={<Shipping />} />
          <Route path="/refund-policy" element={<Refund />} />
          <Route path="/terms-of-service" element={<Terms />} />
          <Route path="/Ebooks/:slug" element={<EbookDetail />} />
          <Route path="/category" element={<Category />} />
          <Route path="/category/:slug" element={<CategoryProducts />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route path="/Login" element={<Login />} />
        <Route path="/payment_success" element={<Success />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
