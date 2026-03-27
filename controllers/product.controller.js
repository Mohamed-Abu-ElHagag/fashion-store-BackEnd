const Product = require("../models/product.model");

// 1. Get all products (Only not deleted)

exports.getAllProducts = async (req, res) => {
  try {
    let query = { is_deleted: false };

    if (req.query.category) {
      query.category_id = req.query.category;
    }

    if (req.query.keyword) {
      query.$or = [
        { name: { $regex: req.query.keyword, $options: "i" } },
        { description: { $regex: req.query.keyword, $options: "i" } },
      ];
    }

    const products = await Product.find(query)
      .populate("category_id", "name")
      .sort({ created_at: -1 });

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Create Product (For Admin)
exports.createProduct = async (req, res) => {
  console.log("Body Data:", req.body); // هيطبع النصوص اللي جاية من الفورم
  console.log("File Data:", req.file);
  try {
    // بنعمل نسخة من البيانات عشان نعدل فيها براحتنا
    const productData = { ...req.body };
    if (productData.name) {
      productData.slug = productData.name
        .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')     // بيمسح الرموز الغريبة
    .replace(/[\s_-]+/g, '-')     // بيبدل المسافات بشرطات
    .replace(/^-+|-+$/g, '');// حذف أي رموز غريبة (عشان الروابط تبقى نظيفة)
    }
    // 1. معالجة الصورة
    if (req.file) {
      productData.image = `/uploads/${req.file.filename}`;
    }

    // 2. تحويل الأرقام (للتأكد إنها مش Strings)
    if (productData.price) productData.price = Number(productData.price);
    if (productData.stock_quantity)
      productData.stock_quantity = Number(productData.stock_quantity);

    // 3. التأكد من الـ Category ID
    // لو مبعوت نص فاضي، احذفه من الكائن عشان المونجو ميضربش error
    if (
      !productData.category_id ||
      productData.category_id === "null" ||
      productData.category_id === ""
    ) {
      delete productData.category_id;
    }

    const product = new Product(productData);
    await product.save();

    res.status(201).json({
      success: true,
      message: "Product created successfully! ✅",
      product,
    });
  } catch (error) {
    console.error("Error in createProduct:", error); // مهم جداً عشان تشوف الغلط في تيرمينال الـ Node
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Get Single Product by Slug
exports.getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      is_deleted: false,
    });
    if (!product) return res.status(404).json({ message: "Product not found" });

    let stock_status = "In Stock";
    if (product.stock_quantity === 0) stock_status = "Out of Stock";
    else if (product.stock_quantity < 5)
      stock_status = `Only ${product.stock_quantity} left in stock!`;

    res.json({ ...product._doc, stock_status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Soft Delete Product
exports.softDeleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { is_deleted: true },
      { new: true },
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product hidden successfully (Soft Deleted)" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. Search & Filter Products
exports.searchProducts = async (req, res) => {
  try {
    const { query, category, subcategory } = req.query;
    let filter = { is_deleted: false };

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ];
    }

    if (category) filter.category_id = category;
    if (subcategory) filter.subcategory_id = subcategory;

    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 6. Update Product (Edit Price, Stock, etc.)
exports.updateProduct = async (req, res) => {
  try {
    const updates = req.body;

    // لو رفع صورة جديدة، حدث المسار
    if (req.file) {
      updates.image = `/uploads/${req.file.filename}`;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }, // عشان يرجعلك المنتج بعد التعديل
    );

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json({ message: "Product updated successfully! 🔄", product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
