import "./Policy.css";
import SEO from "../SEO.jsx";

const Terms = () => {
  return (
    <main className="policy-page">
      <SEO
        title="Terms of Service"
        description="Terms of service for ZYORA E-Books."
        path="/terms-of-service"
      />
      <article className="policy-card">
        <h1>Terms of Service</h1>
        <p className="policy-intro" style={{marginBottom:"10px"}}>
          Welcome to ZYORA.
          By visiting or buying from ebooks.zyoraecom.in, you agree to these
          terms.
        </p>

        <section className="policy-section">
          <h2>1. Our products</h2>
          <p>
            We sell digital e-books. Product descriptions are provided in good
            faith, but we do not guarantee specific results from reading or
            applying the content.
          </p>
        </section>

        <section className="policy-section">
          <h2>2. Pricing and payment</h2>
          <p>
            All prices are in United States Dollars (USD) and include applicable
            taxes unless stated otherwise. We may change prices at any time, but
            the price you see at checkout is the price you pay. Payments are
            processed by secure third-party payment providers. We do not store
            your card details.
          </p>
        </section>

        <section className="policy-section">
          <h2>3. Delivery</h2>
          <p>
            E-books are delivered digitally by email with a download link
            after successful payment. See our Shipping Policy for details.
          </p>
        </section>

        <section className="policy-section">
          <h2>4. License and permitted use</h2>
          <p>
            When you buy an e-book, you receive a personal, non-exclusive,
            non-transferable license to read it for your own use.
          </p>
          <p className="policy-list-intro">
            <strong>You should NOT:</strong>
          </p>
          <ul className="policy-list">
            <li>Copy, resell, share, upload or distribute the e-book or its content.</li>
            <li>
              Post it on websites, groups, messaging channels or file-sharing
              platforms.
            </li>
            <li>Modify it or claim it as your own work.</li>
          </ul>
          <p className="policy-followup">
            All content is the intellectual property of ZYORA or its authors
            and is protected by copyright law. We may cancel access without
            refund if we find misuse or piracy.
          </p>
        </section>

        <section className="policy-section">
          <h2>5. Accounts and accuracy</h2>
          <p>
            You agree to provide correct information, including a valid email
            address, when you order. We are not responsible for failed delivery
            caused by incorrect details.
          </p>
        </section>

        <section className="policy-section">
          <h2>6. Refunds</h2>
          <p>Please see our Return and Refund Policy.</p>
        </section>

        <section className="policy-section">
          <h2>7. Changes</h2>
          <p>
            We may update these terms from time to time. Continued use of the
            site means you accept the updated terms.
          </p>
        </section>

        <section className="policy-section">
          <h2>8. Contact</h2>
          <p>
            Questions? Email{" "}
            <a href="mailto:support@zyoraecom.in">support@zyoraecom.in</a>.
          </p>
        </section>
      </article>
    </main>
  );
};

export default Terms;
