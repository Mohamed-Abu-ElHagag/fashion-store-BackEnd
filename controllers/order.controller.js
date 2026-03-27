const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const Purchase = require("../models/purchase.model");

// 1. Create Order (Checkout)
exports.createOrder = async (req, res) => {
 try {
    const user_id = req.user.id;
    const { shipping_address, phone_number } = req.body;

    // 1. جلب السلة (مرة واحدة)
    const cart = await Cart.findOne({ user_id }).populate("items.product_id");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart empty or already processed" });
    }

    // 2. تجهيز البيانات
    let total_amount = 0;
    const orderItems = cart.items.map(item => {
      total_amount += item.product_id.price * item.quantity;
      return {
        product_id: item.product_id._id,
        quantity: item.quantity,
        price: item.product_id.price
      };
    });

    // 3. 🔥 الضربة القاضية: تحديث المخزن بشرط (Atomic Update with Condition)
    // هنلف على المنتجات ونخصم "فقط" لو الستوك يكفي
    for (const item of cart.items) {
      const result = await Product.updateOne(
        { 
          _id: item.product_id._id, 
          stock_quantity: { $gte: item.quantity } // شرط: اخصم فقط لو الكمية متاحة
        },
        { $inc: { stock_quantity: -item.quantity } }
      );

      if (result.modifiedCount === 0) {
        throw new Error(`Product ${item.product_id.name} is out of stock!`);
      }
    }

    // 4. إنشاء الأوردر ومسح السلة (بشكل متتالي)
    const order = new Order({ user_id, items: orderItems, total_amount, shipping_address, phone_number });
    await order.save();
    await Cart.deleteOne({ user_id }); // امسح السلة فوراً

    return res.status(201).json({ message: "Order placed! ✅", order });

  } catch (error) {
    console.error("Order Error:", error.message);
    return res.status(500).json({ message: error.message });
  }
};

// 2. Get All Orders (Admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("items.product_id", "name price image_url")
      .populate("user_id", "full_name email")
      .sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Update Order Status (Admin Only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const normalizedStatus = status.toLowerCase().trim();

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // تسجيل البيع في جدول المشتريات لو الحالة بقت Delivered
    if (normalizedStatus === "delivered" && order.status !== "delivered") {
      order.payment_status = "Paid";
      const newPurchase = new Purchase({
        order_id: order._id,
        user_id: order.user_id,
        items: order.items,
        total_amount: order.total_amount,
      });
      await newPurchase.save();
    }

    // التعامل مع المخزن في حالة الإلغاء أو التراجع عنه
    if (normalizedStatus === "cancelled" && order.status !== "cancelled") {
      // رجع الكمية للمخزن
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product_id, {
          $inc: { stock_quantity: item.quantity },
        });
      }
    } else if (
      normalizedStatus !== "cancelled" &&
      order.status === "cancelled"
    ) {
      // اخصم الكمية تاني لو رجعنا الأوردر من Cancelled لـ Pending مثلاً
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product_id, {
          $inc: { stock_quantity: -item.quantity },
        });
      }
    }

    order.status = status;
    await order.save();

    const populatedOrder = await Order.findById(order._id).populate(
      "items.product_id",
      "name",
    );
    res.status(200).json({ success: true, order: populatedOrder });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating order", error: error.message });
  }
};

// 4. Get User Specific Orders
exports.getUserOrders = async (req, res) => {
  try {
    const user_id = req.user.id;
    const orders = await Order.find({ user_id })
      .populate("items.product_id", "name price image_url")
      .sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching your orders", error: error.message });
  }
};
