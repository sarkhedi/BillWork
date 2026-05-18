const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db, initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = 'your_secret_key'; // Replace with env variable in prod

app.use(cors());
app.use(express.json());

initDb();

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.split(' ')[1];
    jwt.verify(token, SECRET_KEY, (err, user) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  } else {
    res.sendStatus(401);
  }
};

// 1. AUTH & ONBOARDING
app.post('/api/signup', async (req, res) => {
  const { email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, hashedPassword], function(err) {
      if (err) return res.status(400).json({ error: 'Email already exists' });
      const token = jwt.sign({ id: this.lastID, email }, SECRET_KEY);
      db.run('INSERT INTO business_profiles (user_id) VALUES (?)', [this.lastID]);
      res.json({ token, user: { id: this.lastID, email } });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err || !user) return res.status(400).json({ error: 'User not found' });
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(400).json({ error: 'Invalid password' });
    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY);
    res.json({ token, user: { id: user.id, email: user.email } });
  });
});

app.post('/api/social-login', async (req, res) => {
  const { provider } = req.body;
  const email = `${provider.toLowerCase()}@demo.invoicepro.com`;
  
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    
    if (user) {
      const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY);
      return res.json({ token, user: { id: user.id, email: user.email } });
    } else {
      const hashedPassword = await bcrypt.hash('oauth_mock_password', 10);
      db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, hashedPassword], function(err) {
        if (err) return res.status(400).json({ error: 'Failed to create social account' });
        const token = jwt.sign({ id: this.lastID, email }, SECRET_KEY);
        db.run('INSERT INTO business_profiles (user_id) VALUES (?)', [this.lastID]);
        res.json({ token, user: { id: this.lastID, email } });
      });
    }
  });
});

app.get('/api/profile', authMiddleware, (req, res) => {
  db.get('SELECT * FROM business_profiles WHERE user_id = ?', [req.user.id], (err, profile) => {
    res.json(profile);
  });
});

app.post('/api/profile', authMiddleware, (req, res) => {
  const { name, logo_url, gstin, pan, address, bank_name, account_no, ifsc, upi_id } = req.body;
  db.run(`UPDATE business_profiles SET 
    name = ?, logo_url = ?, gstin = ?, pan = ?, address = ?, bank_name = ?, account_no = ?, ifsc = ?, upi_id = ?
    WHERE user_id = ?`,
    [name, logo_url, gstin, pan, address, bank_name, account_no, ifsc, upi_id, req.user.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// 2. CLIENT MANAGEMENT
app.get('/api/clients', authMiddleware, (req, res) => {
  db.all('SELECT * FROM clients WHERE user_id = ?', [req.user.id], (err, rows) => {
    res.json(rows);
  });
});

app.post('/api/clients', authMiddleware, (req, res) => {
  const { name, email, phone, gstin, pan, billing_address, state_code } = req.body;
  db.run(`INSERT INTO clients (user_id, name, email, phone, gstin, pan, billing_address, state_code) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, name, email, phone, gstin, pan, billing_address, state_code],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

// 3. INVOICES (Simple mock for now)
app.get('/api/invoices', authMiddleware, (req, res) => {
  db.all(`SELECT invoices.*, clients.name as client_name 
    FROM invoices 
    LEFT JOIN clients ON invoices.client_id = clients.id 
    WHERE invoices.user_id = ?`, [req.user.id], (err, rows) => {
    res.json(rows);
  });
});

app.post('/api/invoices', authMiddleware, (req, res) => {
  const { client_id, invoice_number, issue_date, due_date, status, subtotal, total, items } = req.body;
  db.run(`INSERT INTO invoices (user_id, client_id, invoice_number, issue_date, due_date, status, subtotal, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, client_id, invoice_number, issue_date, due_date, status, subtotal, total],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      const invoiceId = this.lastID;
      
      // Insert items
      if (items && items.length > 0) {
        const stmt = db.prepare(`INSERT INTO line_items (invoice_id, description, hsn_sac, quantity, rate, amount) VALUES (?, ?, ?, ?, ?, ?)`);
        items.forEach(item => {
          stmt.run(invoiceId, item.description, item.hsn_sac, item.quantity, item.rate, item.amount);
        });
        stmt.finalize();
      }
      
      res.json({ id: invoiceId });
    }
  );
});

app.get('/api/dashboard', authMiddleware, (req, res) => {
  db.all('SELECT total, status FROM invoices WHERE user_id = ?', [req.user.id], (err, invoices) => {
    if (err) return res.status(500).json({ error: err.message });
    const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
    const outstanding = invoices.filter(i => i.status !== 'Paid').reduce((sum, i) => sum + i.total, 0);
    res.json({ totalRevenue, outstanding, invoiceCount: invoices.length });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
