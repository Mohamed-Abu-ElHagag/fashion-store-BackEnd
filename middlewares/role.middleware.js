exports.isAdmin = (req, res, next) => {
    // Check if user role is Admin (from the decoded token)
    if (req.user && req.user.role === 'Admin') {
        next();
    } else {
        return res.status(403).json({ message: 'Access denied. Admins only!' });
    }
};