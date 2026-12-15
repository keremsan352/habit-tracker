function require_userId(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Giriş yapılmadı.' });
    }
    next();
}

module.exports = require_userId;