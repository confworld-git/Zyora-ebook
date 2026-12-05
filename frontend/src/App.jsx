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
import RequireAdmin from "./Dashboard/RequireAdmin.jsx";

import { Toaster } from "react-hot-toast";

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: "13px",
            fontFamily: "poppins",
          },
        }}
      />
      <Routes>
        {/* Customer Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/Ebooks" element={<Ebooks />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/Ebooks/:slug" element={<EbookDetail />} />
          <Route path="/category" element={<Category />} />
          <Route path="/category/:slug" element={<CategoryProducts />} />
        </Route>

        {/* Admin Dashboard Layout */}
        <Route
          path="/dashboard"
          element={
            <RequireAdmin>
              <Dashboard />
            </RequireAdmin>
          }
        />
        <Route path="/Login" element={<Login />} />

        {/* Payment success page */}
        <Route path="/payment_success" element={<Success />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
