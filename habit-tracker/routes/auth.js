const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db/database');


router.post('/register', (req, res) => {
    const display_name = req.body.display_name;
    let email = req.body.email;
    const password = req.body.password;
    
    if (!display_name || !email || !password ){
        return res.status(400).json({ error: 'İsim, email ve şifre zorunludur' });
    }
    if (password.length < 8){
        return res.status(400).json({ error: 'Şifre uzunluğu 8 karakterden kısa olamaz.'});
    }

    email = email.toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
        return res.status(409).json({ error: 'Bu email zaten kayıtlı.' });
    }
    
    const password_hash = bcrypt.hashSync(password, 10);
    const result = db
    .prepare('INSERT INTO users (display_name, email, password_hash) VALUES (?, ?, ?)')
    .run(display_name, email, password_hash);
    
    return res.status(201).json({ id: result.lastInsertRowid, display_name: display_name, email: email});
});



module.exports = router;