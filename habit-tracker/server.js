const express = require('express'); 
const db = require('./db/database');
const session = require('express-session');

const app = express();             
const port = process.env.PORT || 3000;

// gelen JSON'u req.body'ye koyar, route'lardan önce olmalı
app.use(express.json());
// oturum ayarı, giriş yapan kullanıcıyı hatırlamak için
// canlıda gizli anahtar Render'dan gelir
app.use(session({
    secret: process.env.SESSION_SECRET || 'gelistirme-anahtarı',
    resave: false,
    saveUninitialized: false
}));
// route dosyaları ve adresleri
app.use('/api/auth', require('./routes/auth'));
app.use('/api/habits', require('./routes/habits'));

// deneme, sonra silinecek
app.get('/merhaba', (req,res) => {        
    res.send('Merhaba Kerem');
}); 

// public klasöründeki sayfalar
app.use(express.static('public'));

// foreign key açık mı testi, sonra silinecek
app.get('/fk-test', (req, res) => {
    res.json(db.pragma('foreign_keys'));
});

app.listen(port, () => {           
    console.log(`Example app listening on port ${port}`); 
});
