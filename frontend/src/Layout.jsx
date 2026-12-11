import { Outlet } from "react-router-dom";
import Navbar from "./Home/Navbar/Navbar.jsx";
import Footer from "./Home/Footer/Footer.jsx";
import useSmoothScroll from "./useSmoothScroll.js";

const Layout = () => {
  useSmoothScroll();

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default Layout;