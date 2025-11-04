// ===============================
// Appna Sohel Retail Billing System
// File: db/init_db.js
// Author: Mohammad Muzammil Akram Shaik
// Description: Initializes SQLite database and tables
// ===============================

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure DB folder exists
const dbPath = path.join(__dirname, 'appna_sohel.db');
if (!fs.existsSync(__dirname)) {
  fs.mkdirSync(__dirname, { recursive: true });
}

// Connect to SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Error opening database:", err.message);
  } else {
    console.log("✅ Database connected at:", dbPath);
  }
});

// Create required tables
db.serialize(() => {
  // PRODUCTS TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barcode TEXT UNIQUE,
      name TEXT NOT NULL,
      category TEXT,
      price REAL NOT NULL,
      quantity INTEGER DEFAULT 0
    )
  `);

  // SALES TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      total REAL NOT NULL,
      payment_method TEXT
    )
  `);

  // SALE ITEMS TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER,
      product_id INTEGER,
      quantity INTEGER,
      subtotal REAL,
      FOREIGN KEY(sale_id) REFERENCES sales(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    )
  `);

  console.log("✅ Tables created or already exist.");

  // Insert sample products (only if DB is empty)
  db.all(`SELECT COUNT(*) as count FROM products`, (err, rows) => {
    if (!err && rows[0].count === 0) {
      const stmt = db.prepare(`
        INSERT INTO products (barcode, name, category, price, quantity)
        VALUES (?, ?, ?, ?, ?)
      `);

      const sampleProducts = [
        ['100001', 'USB Cable', 'Electronics', 120.0, 50],
        ['100002', 'Bluetooth Speaker', 'Electronics', 850.0, 15],
        ['100003', 'Extension Board', 'Electrical', 250.0, 30],
        ['100004', 'LED Bulb 9W', 'Electrical', 85.0, 100],
        ['100005', 'Power Bank 10000mAh', 'Electronics', 1100.0, 10],
      ];

      for (const p of sampleProducts) stmt.run(p);
      stmt.finalize();

      console.log("✅ Sample products added successfully.");
    } else {
      console.log("ℹ️ Database already contains products, skipping samples.");
    }
  });
});

// Close database connection after setup
db.close((err) => {
  if (err) {
    console.error("❌ Error closing database:", err.message);
  } else {
    console.log("✅ Database setup complete and connection closed.");
  }
});