const path = require('path');
const Database = require('better-sqlite3');
const fs = require('fs');

// data klasörü yoksa oluşturur
fs.mkdirSync(path.join(__dirname, '..', 'data'), { recursive: true });
const db = new Database(path.join(__dirname, '..', 'data', 'habits.db'));

// SQLite'ta foreign key kapalı gelir, her bağlantıda açmak lazım
db.pragma('foreign_keys = ON');
// tabloları oluşturur, varsa dokunmaz
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
db.exec(schema);

module.exports = db;