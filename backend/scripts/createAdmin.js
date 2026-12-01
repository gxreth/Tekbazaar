require('dotenv').config();
const bcrypt = require('bcryptjs');
const initSchema = require('../config/schema');
const db = require('../config/db');

initSchema();

const [name, email, password] = process.argv.slice(2);
if (!name || !email || !password) {
  console.log('Usage: node scripts/createAdmin.js "Name" email password');
  process.exit(1);
}

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
if (existing) {
  console.log('That email already exists');
  process.exit(1);
}

db.prepare(
  "INSERT INTO users (name, email, password_hash, role, is_verified, status) VALUES (?, ?, ?, 'admin', 1, 'active')"
).run(name, email.toLowerCase(), bcrypt.hashSync(password, 10));

console.log('Admin created:', email);