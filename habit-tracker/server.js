const express = require('express'); 
const db = require('./db/database');
const session = require('express-session');

const app = express();             
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET || 'gelistirme-anahtarı',
    resave: false,
    saveUninitialized: false
}));
app.use('/api/auth', require('./routes/auth'));

app.get('/merhaba', (req,res) => {        
    res.send('Merhaba Kerem');
}); 

app.use(express.static('public'));

app.get('/fk-test', (req, res) => {
    res.json(db.pragma('foreign_keys'));
});

app.listen(port, () => {           
    console.log(`Example app listening on port ${port}`); 
});
