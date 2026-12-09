import "./Footer.css";
import logo from "../../assets/ebook_logo.png";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <section
          className="site-footer__brand"
          aria-label="About Zyora"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <img src={logo} alt="Zyora eBooks" className="site-footer__logo" />
          <p>
            Your digital shelf for ebooks you can read on any screen. Buy once,
            download instantly, keep forever.
          </p>
        </section>

        <nav
          className="site-footer__column"
          aria-labelledby="footer-links"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <h2 id="footer-links">Quick links</h2>
          <ul>
            <li>
              <a href="/category">Categories</a>
            </li>
            <li>
              <a href="/EBooks">E-Books</a>
            </li>
            <li>
              <a href="/contact">Contact</a>
            </li>
          </ul>
        </nav>

        <nav
          className="site-footer__column"
          aria-labelledby="footer-policies"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <h2 id="footer-policies">Service and policies</h2>
          <ul>
            <li>
              <a href="/terms-of-service">Terms of Service</a>
            </li>
            <li>
              <a href="/refund-policy">Refund Policy</a>
            </li>
            <li>
              <a href="/shipping-policy">Shipping Policy</a>
            </li>
          </ul>
        </nav>

        <section
          className="site-footer__column"
          aria-labelledby="footer-contact"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <h2 id="footer-contact">Get in touch</h2>
          <ul>
            <li>
              <a href="mailto:support@zyoraecom.in">support@zyoraecom.in</a>
            </li>
          </ul>
        </section>
      </div>

      <div className="site-footer__bottom">
        <div>
          <svg
            className="footer-notch"
            viewBox="0 0 260 90"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M 260 90 H 0 C 30 90, 35 75, 49 50 C 62 25, 73 12, 100 12 H 160 C 187 12, 198 25, 211 50 C 225 75, 230 90, 260 90 Z" />
          </svg>
        </div>
        <p>Copyright © 2026 ZYORA. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
