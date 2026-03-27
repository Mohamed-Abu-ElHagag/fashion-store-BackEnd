const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 1. Register Logic
exports.register = async (req, res) => {
  try {
    const { full_name, phone_number, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    // Hash password (12 rounds as per the technical proposal)
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      full_name,
      phone_number,
      email,
      password: hashedPassword,
    });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully! ✅" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// استيراد موديل السلة عشان الدمج
const Cart = require("../models/cart.model");

// 2. Login Logic
exports.login = async (req, res) => {
  try {
    const { email, password, guestCart } = req.body; // guestCart بيجي من الفرونت إيند (اختياري)

    // البحث عن المستخدم بالبريد
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Invalid Email or Password" });
    }

    // التأكد من صحة الباسورد
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Email or Password" });
    }

    // --- منطق دمج سلة الزائر (Cart Merging) حسب العرض الفني ---
    if (guestCart && guestCart.length > 0) {
      let userCart = await Cart.findOne({ user_id: user._id });

      if (!userCart) {
        userCart = new Cart({ user_id: user._id, items: [] });
      }

      guestCart.forEach((guestItem) => {
        // لو المنتج موجود في سلة المستخدم أصلاً بنزود الكمية، لو مش موجود بنضيفه
        const itemIndex = userCart.items.findIndex(
          (p) => p.product_id == guestItem.product_id,
        );
        if (itemIndex > -1) {
          userCart.items[itemIndex].quantity += guestItem.quantity;
        } else {
          userCart.items.push(guestItem);
        }
      });
      await userCart.save();
    }

    // إنشاء التوكن (JWT)
    const token = jwt.sign(
      { id: user._id, 
        role: user.role, 
        name: user.full_name 
    },
        process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.status(200).json({
      message: "Login successful! 🚀",
      token,
      user: {
        id: user._id,
        name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
