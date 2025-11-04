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


-- sales and sale lines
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


-- settings table
CREATE TABLE IF NOT EXISTS settings (
key TEXT PRIMARY KEY,
value TEXT
);


-- seed example product
INSERT OR IGNORE INTO products (sku, barcode, name, cost_price, sell_price, stock)
VALUES ('SKU001','8901234567890','Demo Product',100,150,20);