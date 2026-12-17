import "./Policy.css";
import SEO from "../SEO.jsx";

const Shipping = () => {
  return (
    <main className="policy-page">
      <SEO
        title="Shipping Policy"
        description="Shipping and delivery policy of ZYORA E-Books."
        path="/shipping-policy"
      />
      <article className="policy-card">
        <h1>Shipping Policy (Digital Delivery)</h1>
        <p className="policy-intro">
          We sell digital products only. No physical item is shipped and there
          are no shipping charges.
        </p>

        <div className="policy-notice">
          Your e-book download link is delivered by email after your payment is
          confirmed.
        </div>

        <section className="policy-section">
          <h2>Delivery method</h2>
          <p>
            After your payment is confirmed, you will receive an email with your
            download link at the email address you entered at checkout.
          </p>
        </section>

        <section className="policy-section">
          <h2>Delivery time</h2>
          <p>
            Delivery usually takes a few minutes. In rare cases, it may take up
            to 24 hours.
          </p>
        </section>

        <section className="policy-section">
          <h2>Didn&apos;t receive it?</h2>
          <p>
            Please check your spam, junk and promotions folders first. If the
            email is still missing, contact us at{" "}
            <a href="mailto:support@zyoraecom.in">support@zyoraecom.in</a> with
            your order number and we will resend it.
          </p>
        </section>

        <section className="policy-section">
          <h2>Download access</h2>
          <p>
            Please download and save your file soon after purchase. Download
            links may expire or have a limited number of downloads.
          </p>
        </section>

        <section className="policy-section">
          <h2>Availability</h2>
          <p>
            After successful purchase, your e-book download link will be sent
            once to the email address provided during checkout. Please check
            your inbox to access and download your e-book.
          </p>
        </section>
      </article>
    </main>
  );
};

export default Shipping;
