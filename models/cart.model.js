const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        product_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        // cart.model.js
        quantity: {
          type: Number,
          default: 1,
          min: 0, // خليها 0 عشان تسمح للـ Controller يوصل للصفر ويحذف العنصر بسلام ✅
        },
        price_at_addition: {
          type: Number,
          required: true,
        },
      },
    ],
    total_price: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // دي بتعمل الـ createdAt والـ updatedAt لوحدها وبشكل أدق
  },
);

module.exports = mongoose.model("Cart", cartSchema);
