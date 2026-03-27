const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    items: [{
        product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true } 
    }],
    total_amount: { type: Number, required: true },
    shipping_address: { type: String, required: true },
    phone_number: { type: String, required: true }, // مهمة جداً للمندوب
    payment_method: { 
        type: String, 
        default: 'Cash on Delivery' 
    },
    payment_status: {
        type: String,
        enum: ['Unpaid', 'Paid'],
        default: 'Unpaid' // العميل لسه مدفعش للمندوب
    },
    status: { 
        type: String, 
        enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'], 
        default: 'pending' 
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);