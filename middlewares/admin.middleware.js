// middlewares/admin.middleware.js

module.exports = (req, res, next) => {
    // req.user دي جاية من الـ auth middleware اللي بيشتغل قبله
    if (req.user && (req.user.role === 'Admin' || req.user.role === 'admin')) {
        next(); // لو أدمن فعلاً، عدي يا باشا
    } else {
        // لو يوزر عادي بيحاول يدخل، ارفض طلبه
        res.status(403).json({ 
            success: false, 
            message: "Access Denied. Admins only!" 
        });
    }
};