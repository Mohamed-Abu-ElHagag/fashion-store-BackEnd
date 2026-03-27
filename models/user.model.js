const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    full_name: {
        type: String,
        required: [true, "Full name is required"],
        trim: true
    },
    phone_number: {
        type: String,
        required: [true, "Phone number is required"],
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [8, "Password must be at least 8 characters"]
    },
    role: {
        type: String,
        enum: ['admin', 'user', 'guest'],
        default: 'user'
    },
    address: {
        type: String,
        default: ''
    },
    is_active: {
        type: Boolean,
        default: true
    }
}, { 
    timestamps: true // دي بتغنيك عن created_at وبتضيف updatedAt كمان
});

module.exports = mongoose.model('User', userSchema);