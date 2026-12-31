const db = require('./db');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer','seller','admin')),
      is_verified INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','pending','suspended')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seller_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL,
      price REAL NOT NULL CHECK (price > 0),
      hall TEXT,
      condition TEXT,
      meetup_point TEXT,
      image_url TEXT,
      image_alt TEXT,
      status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','sold','removed')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      buyer_id INTEGER NOT NULL REFERENCES users(id),
      total REAL NOT NULL,
      meetup_point TEXT,
      time_slot TEXT,
      payment_status TEXT NOT NULL DEFAULT 'simulated_paid',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      listing_id INTEGER NOT NULL REFERENCES listings(id),
      price REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seller_id INTEGER NOT NULL REFERENCES users(id),
      reviewer_id INTEGER NOT NULL REFERENCES users(id),
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS favourites (
      user_id INTEGER NOT NULL REFERENCES users(id),
      listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
      PRIMARY KEY (user_id, listing_id)
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reporter_id INTEGER NOT NULL REFERENCES users(id),
      seller_id INTEGER REFERENCES users(id),
      listing_id INTEGER REFERENCES listings(id),
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_review','resolved','dismissed')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
        CREATE TABLE IF NOT EXISTS listing_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      alt TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );
    
    CREATE TABLE IF NOT EXISTS cart_items (
      user_id INTEGER NOT NULL REFERENCES users(id),
      listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, listing_id)
    );

    CREATE TABLE IF NOT EXISTS meetup_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category);
    CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price);
    CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
    CREATE INDEX IF NOT EXISTS idx_listings_seller ON listings(seller_id);
    CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
  `);

  const cols = db.prepare('PRAGMA table_info(listings)').all().map((c) => c.name);
  if (!cols.includes('sold_at')) {
    db.exec('ALTER TABLE listings ADD COLUMN sold_at TEXT');
    db.exec("UPDATE listings SET sold_at = created_at WHERE status = 'sold'");
  }

  db.exec(`
    UPDATE listings SET
      image_url = (SELECT url FROM listing_photos WHERE listing_id = listings.id ORDER BY position, id LIMIT 1),
      image_alt = (SELECT alt FROM listing_photos WHERE listing_id = listings.id ORDER BY position, id LIMIT 1)
    WHERE EXISTS (SELECT 1 FROM listing_photos WHERE listing_id = listings.id)
      AND (image_url IS NULL OR image_url NOT IN (SELECT url FROM listing_photos WHERE listing_id = listings.id))
  `);
  }

module.exports = initSchema;