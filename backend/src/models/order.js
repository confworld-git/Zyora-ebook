import mongoose from "mongoose";

const checkoutSchema = new mongoose.Schema(
  {
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        author: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        compareAtPrice: {
          type: Number,
          default: 0,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        total: {
          type: Number,
          required: true,
        },
        coverImage: {
          type: String,
          default: "",
        },
        fileKey: {
          type: String,
          default: "",
        },
      },
    ],

    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    number: {
      type: String,
      required: true,
    },

    orderID: {
      type: String,
      required: true,
    },

    subtotal: {
      type: Number,
      required: true,
    },

    totalItems: {
      type: Number,
      required: true,
    },

    totalProducts: {
      type: Number,
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    razorpayOrderId: {
      type: String,
      default: null,
    },

    paymentId: {
      type: String,
      default: null,
    },

    orderStatus: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending",
    },
    downloadTokenHash: {
      type: String,
      default: null,
    },

    downloadTokenExpiresAt: {
      type: Date,
      default: null,
    },

    downloadCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Checkout = mongoose.model("Checkout", checkoutSchema);

export default Checkout;
