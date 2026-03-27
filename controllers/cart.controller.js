const Cart = require("../models/cart.model");
const Product = require("../models/product.model");

// 1. Add item to cart or update quantity
exports.addToCart = async (req, res) => {
    try {
        const { product_id, quantity } = req.body; // quantity ممكن تكون 1 أو -1
        const user_id = req.user.id;

        const product = await Product.findById(product_id);
        if (!product) return res.status(404).json({ message: "Product not found" });

        // 🛑 تشيك الستوك قبل أي حاجة
        if (quantity > 0 && product.stock_quantity < quantity) {
            return res.status(400).json({ message: "Sorry, the product is out of stock " });
        }

        let cart = await Cart.findOne({ user_id });
        if (!cart) cart = new Cart({ user_id, items: [] });

        const itemIndex = cart.items.findIndex(p => p.product_id.toString() === product_id);

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity += quantity;
            if (cart.items[itemIndex].quantity <= 0) {
                cart.items.splice(itemIndex, 1);
            }
        } else {
            cart.items.push({ product_id, quantity, price_at_addition: product.price });
        }

        // 🔥 التعديل المهم: خصم/زيادة الستوك في جدول المنتجات
        product.stock_quantity -= quantity; 
        await product.save();

        cart.total_price = cart.items.reduce((acc, item) => acc + (item.quantity * item.price_at_addition), 0);
        await cart.save();
        await cart.populate('items.product_id', 'name price image stock_quantity');

        res.status(200).json({ message: "تم تحديث السلة والستوك ✅", cart });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { product_id } = req.params;
    const user_id = req.user.id;

    let cart = await Cart.findOne({ user_id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    // 1. قبل المسح.. لازم نعرف الكمية اللي كانت في السلة كام عشان نرجعها للمخزن
    const itemToDelete = cart.items.find(
      (item) => item.product_id.toString() === product_id
    );

    if (itemToDelete) {
      // 2. زيادة المخزون في جدول المنتجات بالكمية اللي كانت في السلة
      await Product.findByIdAndUpdate(product_id, {
        $inc: { stock_quantity: itemToDelete.quantity }
      });

      // 3. مسح المنتج من السلة
      cart.items = cart.items.filter(
        (item) => item.product_id.toString() !== product_id
      );

      // 4. إعادة حساب السعر الإجمالي
      cart.total_price = cart.items.reduce(
        (acc, item) => acc + item.quantity * item.price_at_addition,
        0
      );

      await cart.save();

      // 5. الـ Populate عشان الفرونت إند يعرض الصور والبيانات صح
      await cart.populate("items.product_id", "name price image stock_quantity");
    }

    res.status(200).json({ message: "Item removed and stock restored", cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// 2. Get user cart (With product details like Name and Image)
exports.getCart = async (req, res) => {
  try {
    const user_id = req.user.id;

    // بنستخدم populate عشان نجيب بيانات المنتج نفسه مش الـ ID بس
    const cart = await Cart.findOne({ user_id }).populate(
      "items.product_id",
      "name price image",
    );

    if (!cart) {
      return res.status(200).json({ items: [], total_price: 0 });
    }

    res.status(200).json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
