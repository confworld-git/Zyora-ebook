import "./Navbar.css";
import logo from "../../assets/ebook_logo.png";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";

const Navbar = () => {
  const { cartCount } = useCart();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <nav className="nav-links" aria-label="Main">
        <a href="/">Home</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </nav>

      <a className="nav-logo" href="/" aria-label="Brand home">
        <svg viewBox="0 0 260 70" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 0 0 H 260 C 230 0, 225 10, 211 30 C 198 49, 187 58, 160 58 H 100 C 73 58, 62 49, 49 30 C 35 10, 30 0, 0 0 Z" />
        </svg>
        <div className="logo-content">
          <img src={logo} alt="" />
          {/* <span>ZYORA</span> */}
        </div>
      </a>

      <div className="nav-actions">
        <a className="pill" href="/category">
          Categories
        </a>
        <a className="pill" href="/Ebooks">
          E-books
        </a>
        <button className="cta" type="button" onClick={() => navigate("/cart")}>
          Cart
          <span className="arrow" aria-hidden="true">
            {cartCount > 0 && <span>{cartCount}</span>}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-shopping-cart preview-icon"
            >
              <path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" />
              <path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25" />
              <circle cx="18" cy="20" r="2" />
              <circle cx="8" cy="20" r="2" />
            </svg>
          </span>
        </button>
        <button className="menu" type="button" aria-label="Open menu">
          <i />
          <i />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
