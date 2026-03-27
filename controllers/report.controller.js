const Purchase = require('../models/purchase.model');

exports.getSalesReport = async (req, res) => {
    try {
        // 1. جلب فواتير البيع (آخر 10 عمليات بيع بالتفصيل)
        const invoices = await Purchase.find()
            .populate('user_id', 'full_name email')
            .populate('items.product_id', 'name')
            .sort({ sale_date: -1 })
            .limit(10);

        // 2. حساب أكثر المنتجات مبيعاً (Top Selling)
        const topProducts = await Purchase.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.product_id",
                    totalSold: { $sum: "$items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "productInfo"
                }
            },
            { $unwind: "$productInfo" },
            {
                $project: {
                    name: "$productInfo.name",
                    totalSold: 1,
                    totalRevenue: 1
                }
            }
        ]);

        res.status(200).json({
            success: true,
            invoices: invoices,      // قائمة الفواتير
            topSelling: topProducts   // الأكثر مبيعاً
        });

    } catch (error) {
        res.status(500).json({ message: "Error generating sales report", error: error.message });
    }
};