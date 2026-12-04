import Razorpay from "razorpay";

console.log(
  "Razorpay Key Status:",
  process.env.RAZORPAY_KEY_ID ? "Loaded" : "Missing"
);

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export default razorpay;