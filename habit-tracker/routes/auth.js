const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db/database');
const requireAuth = require('../middleware/requireAuth');


// kayıt olma
router.post('/register', (req, res) => {
    const display_name = req.body.display_name;
    let email = req.body.email;
    const password = req.body.password;
    
    // eksik bilgi ve kısa şifre kontrolü
    if (!display_name || !email || !password ){
        return res.status(400).json({ error: 'İsim, email ve şifre zorunludur' });
    }
    if (password.length < 8){
        return res.status(400).json({ error: 'Şifre uzunluğu 8 karakterden kısa olamaz.'});
    }

    email = email.toLowerCase();
    // email daha önce kayıtlı mı
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
        return res.status(409).json({ error: 'Bu email zaten kayıtlı.' });
    }
    
    // şifre düz haliyle değil, hash'lenip kaydedilir
    const password_hash = bcrypt.hashSync(password, 10);
    const result = db
    .prepare('INSERT INTO users (display_name, email, password_hash) VALUES (?, ?, ?)')
    .run(display_name, email, password_hash);
    
    return res.status(201).json({ id: result.lastInsertRowid, display_name: display_name, email: email});
});

// giriş yapma
router.post('/login', (req, res) => {
    const password = req.body.password;
    let email = req.body.email;

    if(!password || !email){
        return res.status(400).json({ error: 'Şifre ve email eksik olamaz'});
    }
    email = email.toLowerCase();

    const user = db.prepare('SELECT id, email, display_name, password_hash FROM users WHERE email = ?').get(email);
    // email mi şifre mi yanlış belli olmasın diye iki mesaj da aynı
    if (!user) {
        return res.status(401).json({ error: 'E-posta veya şifre hatalı' });
    }
    
    // yazılan şifre kayıtlı hash ile uyuşuyor mu
    const isCorrect = bcrypt.compareSync(password, user.password_hash);
    if (!isCorrect) {
        return res.status(401).json({ error: 'E-posta veya şifre hatalı' });
    }

    // kullanıcının id'si oturumda tutulur, sonraki isteklerde buradan tanınır
    req.session.userId = user.id;
    return res.status(200).json({ id: user.id, display_name: user.display_name, email: email});
});

// giriş yapan kullanıcının id'si
router.get('/me', requireAuth, (req, res) => {
    const userId = req.session.userId;

    return res.status(200).json({ id: userId });
});

// çıkış yapma, oturum silinir
router.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.status(200).json({ message: 'Çıkış yapıldı.' });
    });
});


module.exports = router;