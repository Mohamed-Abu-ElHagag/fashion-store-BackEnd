const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true, // بيشيل المسافات الزايدة
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true, // بيخلي الرابط دايماً حروف صغيرة
    trim: true,
  },
  description: { type: String, required: true },
  price: {
    type: Number,
    required: true,
    min: [0, "Price cannot be negative"], // حماية للحسابات
  },
  stock_quantity: {
    type: Number,
    required: true,
    default: 0,
    min: [0, "Stock cannot be negative"],
  },
  category_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "Product must belong to a category!"],
  },
  subcategory_id: { type: mongoose.Schema.Types.ObjectId, ref: "Subcategory" },
  image: {
    type: String,
    default: "/uploads/default-product.png", // صورة افتراضية لو منسينا نرفع
  },
  is_deleted: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Product", productSchema);
