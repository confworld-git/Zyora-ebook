import "./Setting.css";

const Setting = () => {
  return (
    <div className="dashboard_setting">
      <header className="contact-data-heading">
        <div>
          <h2>Settings</h2>
          <p className="contact-data-intro">
            Dashboard settings are available now.
          </p>
        </div>
      </header>
      <section>
        <input type="text" placeholder="GTM-"/>
      </section>
    </div>
  );
};

export default Setting;
