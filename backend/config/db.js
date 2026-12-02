require('dotenv').config();
const Database = require('better-sqlite3');
const path = require('path');

const dbFile = process.env.DATABASE_FILE || './data/tekbazaar.db';
const db = new Database(path.resolve(__dirname, '..', dbFile));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

module.exports = db;