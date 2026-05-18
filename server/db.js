const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initDb = () => {
  db.serialize(() => {
    // Users
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      plan TEXT DEFAULT 'free',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // BusinessProfile
    db.run(`CREATE TABLE IF NOT EXISTS business_profiles (
      user_id INTEGER PRIMARY KEY,
      name TEXT,
      logo_url TEXT,
      gstin TEXT,
      pan TEXT,
      address TEXT,
      bank_name TEXT,
      account_no TEXT,
      ifsc TEXT,
      upi_id TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`);

    // Client
    db.run(`CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      gstin TEXT,
      pan TEXT,
      billing_address TEXT,
      state_code TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`);

    // Invoice
    db.run(`CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      client_id INTEGER NOT NULL,
      invoice_number TEXT NOT NULL,
      issue_date TEXT,
      due_date TEXT,
      status TEXT DEFAULT 'Draft',
      currency TEXT DEFAULT 'INR',
      notes TEXT,
      terms TEXT,
      subtotal REAL DEFAULT 0,
      discount REAL DEFAULT 0,
      cgst REAL DEFAULT 0,
      sgst REAL DEFAULT 0,
      igst REAL DEFAULT 0,
      tds REAL DEFAULT 0,
      total REAL DEFAULT 0,
      pdf_url TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(client_id) REFERENCES clients(id)
    )`);

    // LineItem
    db.run(`CREATE TABLE IF NOT EXISTS line_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL,
      description TEXT,
      hsn_sac TEXT,
      quantity REAL DEFAULT 0,
      unit TEXT,
      rate REAL DEFAULT 0,
      amount REAL DEFAULT 0,
      tax_rate REAL DEFAULT 0,
      FOREIGN KEY(invoice_id) REFERENCES invoices(id)
    )`);

    // EmailLog
    db.run(`CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      opened_at DATETIME,
      recipient_email TEXT,
      FOREIGN KEY(invoice_id) REFERENCES invoices(id)
    )`);
  });
};

module.exports = { db, initDb };
