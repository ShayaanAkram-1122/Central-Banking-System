const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, generateAccountNumber, generateIBAN } = require('../db');

const router = express.Router();

// User Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      user: userWithoutPassword,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// User Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, username, email, password, cnic, contactNumber, accountType, initialBalance } = req.body;

    console.log('Signup request received:', { name, username, email, accountType, initialBalance });

    if (!name || !username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, username, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    // Test database connection first
    try {
      await pool.query('SELECT 1');
      console.log('Database connection verified');
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return res.status(500).json({ success: false, message: 'Database connection failed', error: dbError.message });
    }

    // Check if users table exists
    try {
      const tableCheck = await pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'users'
        );
      `);
      console.log('Users table exists:', tableCheck.rows[0].exists);
      if (!tableCheck.rows[0].exists) {
        return res.status(500).json({ success: false, message: 'Users table does not exist. Please restart the server to initialize the database.' });
      }
    } catch (tableError) {
      console.error('Table check error:', tableError);
    }

    // Check if user already exists
    const emailCheck = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const usernameCheck = await pool.query('SELECT id FROM users WHERE username = $1', [username]);
    if (usernameCheck.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate account number and IBAN
    const accountNumber = generateAccountNumber();
    const iban = generateIBAN(accountNumber);

    console.log('Attempting to insert user into database...');

    // Insert user
    const result = await pool.query(
      `INSERT INTO users (name, username, email, password, cnic, contact_number, account_type, initial_balance, account_number, iban, balance)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, name, username, email, cnic, contact_number, account_type, account_number, iban, balance, status, role, created_at`,
      [
        name,
        username,
        email,
        hashedPassword,
        cnic || null,
        contactNumber || null,
        accountType || 'savings',
        initialBalance ? parseFloat(initialBalance) : 0,
        accountNumber,
        iban,
        initialBalance ? parseFloat(initialBalance) : 0
      ]
    );

    console.log('User inserted successfully:', result.rows[0]?.id);

    if (!result.rows || result.rows.length === 0) {
      console.error('No user returned from INSERT query');
      return res.status(500).json({ success: false, message: 'Failed to create user - no data returned' });
    }

    const newUser = result.rows[0];

    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    console.log('User created successfully with ID:', newUser.id);

    res.status(201).json({
      success: true,
      user: newUser,
      token
    });
  } catch (error) {
    console.error('Signup error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
      stack: error.stack
    });
    res.status(500).json({ 
      success: false, 
      message: 'Server error during signup',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});
// ----------------- ADMIN SIGNUP -----------------
router.post('/admin/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    // Check if admin exists
    const emailCheck = await pool.query('SELECT id FROM admins WHERE email = $1', [email]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Admin with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert admin into DB
    const result = await pool.query(
      `INSERT INTO admins (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role, created_at`,
      [name, email, hashedPassword]
    );

    const newAdmin = result.rows[0];

    res.status(201).json({
      success: true,
      admin: newAdmin,
      message: 'Admin created successfully'
    });

  } catch (error) {
    console.error('Admin signup error:', error);
    res.status(500).json({ success: false, message: 'Server error during admin signup' });
  }
});

// ----------------- ADMIN LOGIN -----------------
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const result = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const admin = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Return admin info (without password)
    const { password: _, secret_code: __, ...adminWithoutSensitive } = admin;

    // Generate JWT token for admin
    const token = jwt.sign(
      { adminId: admin.id, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      admin: adminWithoutSensitive,
      token,
      message: 'Login successful'
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Server error during admin login' });
  }
});

module.exports = router;