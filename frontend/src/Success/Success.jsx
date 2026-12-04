import "./Success.css";
import { useEffect } from "react";

const Success = () => {
  useEffect(() => {
    document.body.style.border = "0";
    return () => {
      document.body.style.border = "";
    };
  }, []);
  return (
    <div className="success_page">
      <div className="success_card">
        <div className="success_top">
          <div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="60"
              height="60"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-check preview-icon"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h1>Payment Successfull</h1>
        </div>
        <div className="success_bottom">
            <h1>Payment details</h1>
        </div>
      </div>
    </div>
  );
};

export default Success;
