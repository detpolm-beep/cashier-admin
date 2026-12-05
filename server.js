// Express server with PostgreSQL
const express = require('express');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config(); // Load .env file
const app = express();

const PORT = parseInt(process.env.PORT || '3000', 10);

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

// Connection error handler
pool.on('error', (err) => {
  console.error('❌ Database pool error:', err);
});

// Initialize database tables
async function initDB() {
  if (!process.env.DATABASE_URL) {
    console.warn('⚠️ DATABASE_URL not set - skipping DB initialization');
    return;
  }
  
  try {
    console.log('🔄 Initializing database...');
    console.log('📡 Database URL:', process.env.DATABASE_URL ? 'Set' : 'Not set');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS teachers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password_hash VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('✅ Teachers table created');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        teacher_id INTEGER REFERENCES teachers(id),
        name VARCHAR(100),
        coins INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('✅ Students table created');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES students(id),
        amount INTEGER,
        type VARCHAR(20),
        description VARCHAR(200),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('✅ Transactions table created');
    
    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Database init error:', err.message);
    console.error('Stack:', err.stack);
  }
}

initDB();

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: process.env.DATABASE_URL ? 'configured' : 'not configured'
  });
});

// Get all students (for external apps)
app.get('/api/all-students', async (req, res) => {
  try {
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ students: [], error: 'Database not configured' });
    }
    
    const result = await pool.query(`
      SELECT s.*, t.name as teacher_name 
      FROM students s
      LEFT JOIN teachers t ON s.teacher_id = t.id
      ORDER BY s.created_at DESC
    `);
    res.json({ students: result.rows, success: true });
  } catch (err) {
    console.error('Get all students error:', err);
    res.status(500).json({ students: [], error: err.message });
  }
});

// Get all transactions (for external apps)
app.get('/api/all-transactions', async (req, res) => {
  try {
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ transactions: [], error: 'Database not configured' });
    }
    
    const result = await pool.query(`
      SELECT t.*, s.name as student_name 
      FROM transactions t
      LEFT JOIN students s ON t.student_id = s.id
      ORDER BY t.created_at DESC
      LIMIT 100
    `);
    res.json({ transactions: result.rows, success: true });
  } catch (err) {
    console.error('Get all transactions error:', err);
    res.status(500).json({ transactions: [], error: err.message });
  }
});

// Teacher login
app.post('/api/teacher/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ error: 'Database not configured', success: false });
    }
    
    const result = await pool.query('SELECT * FROM teachers WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials', success: false });
    }
    
    // Simple password check (in production use bcrypt)
    if (result.rows[0].password_hash !== password) {
      return res.status(401).json({ error: 'Invalid credentials', success: false });
    }
    
    res.json({ success: true, teacher: result.rows[0] });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message, success: false });
  }
});

// Teacher register
app.post('/api/teacher/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ error: 'Database not configured', success: false });
    }
    
    const result = await pool.query(
      'INSERT INTO teachers (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email, password]
    );
    res.json({ success: true, teacher: result.rows[0] });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: err.message, success: false });
  }
});

// Add student
app.post('/api/students', async (req, res) => {
  try {
    const { teacher_id, name } = req.body;
    
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ error: 'Database not configured', success: false });
    }
    
    const result = await pool.query(
      'INSERT INTO students (teacher_id, name) VALUES ($1, $2) RETURNING *',
      [teacher_id, name]
    );
    res.json({ success: true, student: result.rows[0] });
  } catch (err) {
    console.error('Add student error:', err);
    res.status(500).json({ error: err.message, success: false });
  }
});

// Get students by teacher
app.get('/api/students/:teacher_id', async (req, res) => {
  try {
    const { teacher_id } = req.params;
    
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ students: [], error: 'Database not configured' });
    }
    
    const result = await pool.query('SELECT * FROM students WHERE teacher_id = $1', [teacher_id]);
    res.json({ students: result.rows, success: true });
  } catch (err) {
    console.error('Get students error:', err);
    res.status(500).json({ students: [], error: err.message });
  }
});

// Add coin transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const { student_id, amount, type, description } = req.body;
    
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ error: 'Database not configured', success: false });
    }
    
    const result = await pool.query(
      'INSERT INTO transactions (student_id, amount, type, description) VALUES ($1, $2, $3, $4) RETURNING *',
      [student_id, amount, type, description]
    );
    
    // Update student coins
    await pool.query('UPDATE students SET coins = coins + $1 WHERE id = $2', [amount, student_id]);
    
    res.json({ success: true, transaction: result.rows[0] });
  } catch (err) {
    console.error('Add transaction error:', err);
    res.status(500).json({ error: err.message, success: false });
  }
});

// Get student coins history
app.get('/api/transactions/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ transactions: [], error: 'Database not configured' });
    }
    
    const result = await pool.query('SELECT * FROM transactions WHERE student_id = $1 ORDER BY created_at DESC', [student_id]);
    res.json({ transactions: result.rows, success: true });
  } catch (err) {
    console.error('Get transactions error:', err);
    res.status(500).json({ transactions: [], error: err.message });
  }
});

// Main route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'cashier-app.html'));
});

// Admin dashboard route
app.get('/admin-dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-dashboard.html'));
});

// Catch all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'cashier-app.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n========================================`);
  console.log(`🚀 Server started successfully!`);
  console.log(`📡 Listening on 0.0.0.0:${PORT}`);
  console.log(`🌐 URL: http://0.0.0.0:${PORT}`);
  console.log(`📊 Admin: http://0.0.0.0:${PORT}/admin-dashboard.html`);
  console.log(`✅ Ready to accept connections`);
  console.log(`========================================\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, closing gracefully...');
  pool.end();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, closing gracefully...');
  pool.end();
  process.exit(0);
});

// Error handlers
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});
