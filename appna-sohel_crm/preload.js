// preload.js — secure bridge between renderer and backend database

const { contextBridge, ipcRenderer } = require('electron');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const os = require('os');

// Determine a safe writable path for the database
const userDataPath = path.join(os.homedir(), 'AppnaSohelData');
if (!fs.existsSync(userDataPath)) fs.mkdirSync(userDataPath);

const dbPath = path.join(userDataPath, 'appna_sohel.db');

// Create or open the database
const db = new Database(dbPath);

// Ensure essential tables exist (safety check)
db.exec(`
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE,
  barcode TEXT UNIQUE,
  name TEXT NOT NULL,
  cost_price REAL DEFAULT 0,
  sell_price REAL NOT NULL,
  stock INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 5,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  total REAL,
  paid REAL,
  change_given REAL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sale_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id INTEGER,
  product_id INTEGER,
  qty INTEGER,
  price REAL,
  FOREIGN KEY(sale_id) REFERENCES sales(id),
  FOREIGN KEY(product_id) REFERENCES products(id)
);
`);

// Securely expose only minimal APIs to the renderer
contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Run an SQL query (SELECT, INSERT, UPDATE, DELETE)
   * @param {string} sql - SQL query string
   * @param {Array} params - bound parameters
   * @returns {Array|Object} result or error
   */
  query: (sql, params = []) => {
    try {
      const stmt = db.prepare(sql);
      if (/^\\s*(select|pragma)/i.test(sql)) {
        return stmt.all(params); // SELECT → array
      } else {
        const info = stmt.run(params); // INSERT/UPDATE/DELETE → changes + id
        return { changes: info.changes, lastInsertRowid: info.lastInsertRowid };
      }
    } catch (err) {
      console.error('SQL Error:', err);
      return { error: err.message };
    }
  },

  /**
   * Close database connection
   */
  close: () => {
    try {
      db.close();
    } catch (err) {
      console.error('DB close error:', err);
    }
  },

  /**
   * Show system file dialogs via ipcRenderer (used if needed)
   */
  showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options)
});

console.log('✅ Preload script loaded, database ready at:', dbPath);
