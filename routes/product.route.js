const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controller");

// استدعاء الميدل وير - لاحظ استدعاء الـ admin كملف كامل
const auth = require("../middlewares/auth.middleware");
const admin = require("../middlewares/admin.middleware"); // الملف الجديد اللي أنت عملته
const upload = require("../middlewares/upload.middleware");

// --- المسارات العامة (Public Routes) ---
router.get("/", productController.getAllProducts);
router.get("/search", productController.searchProducts);
router.get("/:slug", productController.getProductBySlug);

// --- مسارات الأدمن (Admin Routes) ---

/**
 * إضافة منتج جديد
 * نستخدم [auth, admin] بالترتيب للتأكد من الهوية ثم الصلاحية
 */
router.post(
  "/",
  upload.single("image"),
  [auth, admin],
  productController.createProduct,
);
/**
 * تحديث منتج
 * أضفنا الحماية [auth, admin] عشان مش أي حد يغير بيانات المنتجات
 */
router.put(
  "/:id",
  [auth, admin],
  upload.single("image"),
  productController.updateProduct,
);

/**
 * مسح المنتج (Soft Delete)
 */
router.delete("/:id", [auth, admin], productController.softDeleteProduct);

module.exports = router;
