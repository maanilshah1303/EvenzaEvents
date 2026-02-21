const jwt = require('jsonwebtoken');

// JWT Secret
const JWT_SECRET = 'evenza-event-planners-secret-key';

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ success: false, message: 'Invalid or expired token' });
        }
        
        req.user = user;
        next();
    });
}

module.exports = { authenticateToken, JWT_SECRET };