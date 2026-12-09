import "./Contact.css";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import SEO from "../SEO.jsx";

import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";

const SUPPORT_EMAIL = "support@zyoraecom.in";
const subject = "Support Request - ZYORA";
const body = `Hello ZYORA Support Team,
You can write your query here...
Thank you.`;

function Contact() {
  const [phone, setPhone] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: phone || "Not provided",
      message: formData.get("message"),
    };
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/contact/submit`,
        data,
      );
      toast.success("Message submitted successfully!");
      event.target.reset();
      setPhone("");
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <main
      className="contact-page"
      data-aos="fade-up"
      data-aos-anchor-placement="top-bottom"
    >
      <SEO
        title="Contact ZYORA E-Books"
        description="Contact the ZYORA eBook support team for help with purchases, digital downloads and general enquiries."
        keywords="contact ZYORA, e-book support, digital download help"
        path="/contact"
        pageType="ContactPage"
      />
      <section
        className="contact-intro"
        aria-labelledby="contact-title"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        <h1
          id="contact-title"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          Talk to the <span className="highlight_text">Zyora</span> eBook team
        </h1>
        {/* <p
          className="contact-lead"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          Questions about an order, a download or a title? Send us a message and
          a real person will answer.
        </p> */}
        <p
          className="contact-description"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          Have questions about ZYORA eBooks or digital downloads? Contact our
          support team for assistance with purchases, downloads and general
          enquiries.
        </p>
        <a
          className="contact-email"
          target="_blank"
          rel="noopener noreferrer"
          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SUPPORT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <span className="contact-email-icon" aria-hidden="true">
            @
          </span>
          <span>
            <small>CONTACT OUR SUPPORT TEAM</small>
            {SUPPORT_EMAIL}
          </span>
          <span className="contact-email-arrow" aria-hidden="true">
            ↗
          </span>
        </a>
        {/* <div className="contact-note">
          <span className="contact-note-mark" aria-hidden="true">
            “
          </span>
          <p>
            Need help with a purchase or download? Include your order details
            and we’ll point you in the right direction.
          </p>
        </div> */}
      </section>

      <section
        className="contact-form-card"
        aria-labelledby="contact-form-title"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        <div className="contact-form-heading">
          <div>
            <h2 id="contact-form-title">How can we help?</h2>
          </div>
          <span className="contact-spark" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-user-round-check preview-icon"
            >
              <path d="M2 21a8 8 0 0 1 13.292-6" />
              <circle cx="10" cy="8" r="5" />
              <path d="m16 19 2 2 4-4" />
            </svg>
          </span>
        </div>
        <p className="contact-form-description">
          Please fill in the details below or send us an email directly.
        </p>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="contact-field">
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              placeholder="Your name"
              autoComplete="name"
              required
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-phone">
              Phone number with country code
            </label>
            <PhoneInput
              id="contact-phone"
              name="phone"
              type="tel"
              defaultCountry="US"
              value={phone}
              onChange={setPhone}
              placeholder="Your phone number"
              autoComplete="tel"
              required
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message">How can we help?</label>
            <textarea
              id="contact-message"
              name="message"
              placeholder="Tell us a little about what you need..."
              rows="5"
              required
            />
          </div>

          <button className="contact-submit" type="submit">
            Send message
            <span aria-hidden="true">↗</span>
          </button>
        </form>
      </section>
    </main>
  );
}

export default Contact;
