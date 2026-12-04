import { useEffect, useState } from "react";
import "./Orders.css";
import axios from "axios";

const Orders = () => {
  const [orderData, setOrderData] = useState();

  const getOrderData = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/order`,
      );
      console.log(response.data.data);
      setOrderData(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getOrderData();
  }, []);
  return (
    <div className="dashboard_setting">
      <header className="contact-data-heading">
        <div>
          <h2>Orders</h2>
          <p className="contact-data-intro">Order data listed here.</p>
        </div>
      </header>
    </div>
  );
};

export default Orders;
