import "./About.css";
import book from "../assets/Images/book.png";
import about from "../assets/Images/about.png";
import about_vd from "../assets/Images/ebooks.mp4";
import stack from "../assets/Images/stack.jfif";
import SEO from "../SEO.jsx";
import { useNavigate } from "react-router-dom";

const About = () => {
  const navigate = useNavigate();
  return (
    <div className="about">
      <SEO
        title="About ZYORA E-Books"
        description="Learn about ZYORA eLibrary and our mission to make digital reading and learning accessible through a growing collection of e-books."
        keywords="about ZYORA, digital e-book library, online e-books"
        path="/about"
        pageType="AboutPage"
      />
      <div className="about_video">
        {/* <img src={aboutGif} alt="" /> */}
        <video src={about_vd} loop autoPlay muted></video>
      </div>
      <section className="about_head_section">
        <div
          className="about_head"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          <span
            className="home_head_subtitle"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            Discover More. Learn More. Imagine More.
          </span>
          <h1
            className="home_head_title"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            About ZYORA E-Book
          </h1>
          <p data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            Welcome to ZYORA eLibrary, your digital destination for stories,
            knowledge, inspiration and ideas. We believe that a great book can
            inspire a new perspective, spark creativity, build knowledge and
            open doors to endless possibilities. That's why we're bringing
            together a growing collection of digital E-Books designed for
            curious minds, passionate readers, lifelong learners and anyone who
            loves discovering something new.
          </p>
          <p data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            Whether you're looking for an engaging story, valuable knowledge,
            educational resources or fresh inspiration, ZYORA eLibrary makes
            discovering your next read simple and convenient.
          </p>
        </div>
        <div className="img_template">
          <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            <img src={about} alt="about" />
            {/* <video src={about_vd} loop autoPlay muted></video> */}
          </div>
        </div>
      </section>
      <section className="about_story">
        <h1
          className="home_head_title"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          Our Story
        </h1>
        <p data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          ZYORA eLibrary was created with one simple idea: making reading and
          learning more accessible in the digital world. As the way people read
          and discover information continues to evolve, we wanted to create a
          place where readers could explore interesting content and access their
          favourite E-Books without unnecessary complications. Our goal is to
          bring together meaningful digital reading experiences across different
          interests, subjects and age groups — all in one convenient
          destination.
        </p>
      </section>
      <section className="about_why">
        <h1
          className="home_head_title"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          Why Choose ZYORA E-Books?
        </h1>
        <section>
          <div
            className="about_why_content"
            data-aos="fade-up"
            data-aos-anchor-placement="top-bottom"
          >
            <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
              <h1>
                <i>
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
                    class="lucide lucide-file-key preview-icon"
                  >
                    <path d="M14 2v5a1 1 0 0 0 1 1h5" />
                    <path d="M4 12v6" />
                    <path d="M4 14h2" />
                    <path d="M9.65 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v4" />
                    <circle cx="4" cy="20" r="2" />
                  </svg>
                </i>
                Instant Digital Access
              </h1>
              <p>
                Get access to your purchased E-Books digitally without waiting
                for physical delivery.
              </p>
            </div>
            <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
              <h1>
                <i>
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
                    class="lucide lucide-globe-check preview-icon"
                  >
                    <path d="m15 6 2 2 4-4" />
                    <path d="M2 12h20A10 10 0 1 1 12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 4-10" />
                  </svg>
                </i>
                Read Anywhere
              </h1>
              <p>
                Enjoy your E-Books on compatible smartphones, tablets, laptops,
                and other reading devices.
              </p>
            </div>
            <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
              <h1>
                <i>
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
                    class="lucide lucide-shapes preview-icon"
                  >
                    <path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <circle cx="17.5" cy="17.5" r="3.5" />
                  </svg>
                </i>
                Explore Different Interests
              </h1>
              <p>
                Discover a growing collection of E-Books covering stories,
                education, knowledge and everyday interests.
              </p>
            </div>
            <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
              <h1>
                <i>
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
                    class="lucide lucide-shopping-cart-plus preview-icon"
                  >
                    <path d="M16 5h6" />
                    <path d="M19 2v6" />
                    <path d="m2.05 2.05 1.099-.028a1 1 0 011.008.815l2.69 14.347A1 1 0 007.83 18H18" />
                    <path d="M4.564 5H12" />
                    <path d="M6.25 14h12.712a2 2 0 001.991-1.57l.172-1.041" />
                    <circle cx="18" cy="20" r="2" />
                    <circle cx="8" cy="20" r="2" />
                  </svg>
                </i>
                Simple Shopping Experience
              </h1>
              <p>
                Browse, choose and purchase your favourite E-Books through a
                convenient online shopping experience.
              </p>
            </div>
            <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
              <h1>
                <i>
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
                    class="lucide lucide-landmark preview-icon"
                  >
                    <path d="M10 18v-7" />
                    <path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z" />
                    <path d="M14 18v-7" />
                    <path d="M18 18v-7" />
                    <path d="M3 22h18" />
                    <path d="M6 18v-7" />
                  </svg>
                </i>
                A Library That Keeps Growing
              </h1>
              <p>
                We're continuously working to bring new titles and interesting
                digital reading experiences to our readers.
              </p>
            </div>
          </div>
          <div data-aos="fade-up" data-aos-anchor-placement="top-bottom">
            <img src={stack} alt="stack" />
          </div>
        </section>
      </section>
      <section className="about_start">
        <h1 data-aos="fade-up" data-aos-anchor-placement="top-bottom">
          Start Your Reading journey
        </h1>
        <img
          src={book}
          alt="book"
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        />
        <button
          onClick={() => navigate("/EBooks")}
          data-aos="fade-up"
          data-aos-anchor-placement="top-bottom"
        >
          Explore E-Books
        </button>
      </section>
    </div>
  );
};

export default About;
