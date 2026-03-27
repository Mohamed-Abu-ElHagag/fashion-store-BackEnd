const multer = require('multer');
const path = require('path');

// تحديد مكان الحفظ واسم الملف
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // الصور هتتحفظ في فولدر اسمه uploads
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname)); // اسم فريد للصورة
    }
});

// فلتر للتأكد إن المرفوع صور فقط
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only images are allowed!'), false);
    }
};

module.exports = multer({ storage, fileFilter });