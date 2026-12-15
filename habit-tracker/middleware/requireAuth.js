// giriş yapılmadıysa istek buradan geçemez
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Giriş yapılmadı.' });
    }
    // giriş yapılmış, devam
    next();
}

module.exports = requireAuth;