import "./Why.css";
import { useNavigate } from "react-router-dom";

const BENEFITS = [
  {
    title: "Instant delivery",
    description:
      "Your download link is ready as soon as payment clears. No waiting, no shipping.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m15 6 2 2 4-4" />
        <path d="M2 12h20A10 10 0 1 1 12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 4-10" />
      </svg>
    ),
  },
  {
    title: "Read anywhere",
    description:
      "Phone, tablet, e-reader or laptop. Your ebooks open on all of them.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 14v4" />
        <path d="M18 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7" />
        <path d="M7 18h4" />
        <rect x="15" y="9" width="7" height="12" rx="2" />
      </svg>
    ),
  },
  {
    title: "Secure checkout",
    description:
      "Payments run through Shopify Checkout, so your card details stay protected.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 9.807V6a1 1 0 0 0-1-1c-2 0-4.49-1.19-6.24-2.72a1.17 1.17 0 0 0-1.52 0C9.5 3.8 7 5 5 5a1 1 0 0 0-1 1v7c0 3.88 2.107 6.254 5 7.796" />
        <path d="M19 17v-2a2 2 0 0 0-4 0v2" />
        <rect x="13" y="17" width="8" height="5" rx="1" />
      </svg>
    ),
  },
  {
    title: "Real support",
    description:
      "Stuck on a download? Message us and a real person replies within one business day.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
        <path d="M21 16v2a4 4 0 0 1-4 4h-5" />
      </svg>
    ),
  },
];

const Why = () => {
  const navigate = useNavigate()
  return (
    <section
      className="why"
      aria-labelledby="why-title"
      data-aos="fade-up"
      data-aos-anchor-placement="top-bottom"
    >
      <header className="why__header">
        <div>
          <h1
            className="home_head_title"
            id="why-title"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            Why readers choose Zyora eBook
          </h1>
          <p
            className="home_head_subtitle"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            We keep buying simple, so you spend your time reading instead of
            waiting.
          </p>
        </div>
        <button
          className="why__cta"
          type="button"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
          onClick={()=>navigate("/Ebooks")}
        >
          Start reading
          <span aria-hidden="true">↗</span>
        </button>
      </header>

      <div
        className="why_list"
        data-aos="fade-up"
        data-aos-anchor-placement="top-bottom"
      >
        {BENEFITS.map(({ title, description, icon }) => (
          <article
            className="why-card"
            key={title}
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            <h3>
              <div className="why-card__icon" aria-hidden="true">
                {icon}
              </div>
              {title}
            </h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Why;
