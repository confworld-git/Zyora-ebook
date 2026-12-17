import "./Policy.css";
import SEO from "../SEO.jsx";

const Refund = () => {
  return (
    <main className="policy-page">
      <SEO
        title="Refund Policy"
        description="Refund and cancellation policy of ZYORA E-Books."
        path="/refund-policy"
      />
      <article className="policy-card">
        <h1>Return and Refund Policy</h1>
        <p className="policy-intro" style={{marginBottom:"10px"}}>
          Because our products are digital e-books that are delivered instantly
          and cannot be returned, all sales are generally final. Once an e-book
          has been delivered or downloaded, we are unable to offer a refund.
        </p>

        <section className="policy-section">
          <h2>When we can help or issue a refund</h2>
          <p>We will gladly help or refund you in these cases:</p>
          <ul className="policy-list">
            <li>
              The file is corrupted, incomplete or will not open and we cannot
              fix it.
            </li>
            <li>You were charged more than once for the same order.</li>
            <li>You received a different e-book than the one you purchased.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>How to request a refund</h2>
          <p>
            Email us at{" "}
            <a href="mailto:support@zyoraecom.in">support@zyoraecom.in</a>{" "}
            within 24 hours of your purchase with your order number and a short
            description of the problem. We may ask for a screenshot. We will
            first try to fix the issue by sending a new file.
          </p>
        </section>

        <section className="policy-section">
          <h2>Refund processing</h2>
          <p>
            Approved refunds are returned to the original payment method within
            14 business days. The time it takes to appear in your account
            depends on your bank or payment provider.
          </p>
        </section>

        <section className="policy-section">
          <h2>When refunds are not available</h2>
          <p>
            We do not offer refunds for change of mind, accidental purchases
            where the file has already been downloaded or because the content
            did not meet your personal expectations. Please read the product
            description and preview carefully before buying.
          </p>
        </section>
      </article>
    </main>
  );
};

export default Refund;
