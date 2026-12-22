const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const databasePath = path.resolve(
    process.cwd(),
    process.env.DB_FILE || './database/tekbazaar.sqlite'
);

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);

db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

const schemaPath = path.join(__dirname, '../../database/schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

db.exec(schema);

console.log('SQLite database connected successfully.');

module.exports = db;