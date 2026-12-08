const path = require('path');
const Database = require('better-sqlite3');
const fs = require('fs');

fs.mkdirSync(path.join(__dirname, '..', 'data'), { recursive: true });
const db = new Database(path.join(__dirname, '..', 'data', 'habits.db'));

db.pragma('foreign_keys = ON');
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
db.exec(schema);

module.exports = db;