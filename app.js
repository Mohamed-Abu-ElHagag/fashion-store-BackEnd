require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// --- Middlewares ---
app.use(express.json()); // To parse JSON bodies
app.use(cors({
  origin: 'http://localhost:4200', // مسار مشروع الأنجولار بتاعك
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
})); // To allow cross-origin requests (for Angular)
app.use("/uploads", express.static("uploads")); // To serve product images
app.use("/api/auth", require("./routes/auth.route"));
app.use("/api/products", require("./routes/product.route"));
app.use("/api/cart", require("./routes/cart.route"));
app.use("/api/reports", require("./routes/report.route"));
app.use("/api/categories", require("./routes/category.routes"));
app.use('/api/orders', require('./routes/order.route'));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB successfully! ✅"))
  .catch((err) => console.error("Database connection error: ❌", err));

// --- Basic Route for Testing ---
app.get("/", (req, res) => {
  res.send("Fashion Store Server is running...");
});

// --- Server Startup ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT} 🚀`);
});
