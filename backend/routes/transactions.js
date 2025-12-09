const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/authentication');

const router = express.Router();

// Get all transactions (for user or all if admin)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'admin') {
      // Admin can see all transactions
      query = `
        SELECT 
          transaction_id as id,
          from_bank as "fromBank",
          to_bank as "toBank",
          amount,
          type,
          status,
          created_at as date
        FROM transactions
        ORDER BY created_at DESC
        LIMIT 100
      `;
      params = [];
    } else {
      // Users see their own transactions
      query = `
        SELECT 
          transaction_id as id,
          from_bank as "fromBank",
          to_bank as "toBank",
          amount,
          type,
          status,
          created_at as date
        FROM transactions
        WHERE user_id = $1
        ORDER BY created_at DESC
      `;
      params = [req.user.id];
    }

    const result = await pool.query(query, params);

    res.json({ success: true, transactions: result.rows });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create new transaction
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { toBank, amount, type } = req.body;

    if (!toBank || !amount || !type) {
      return res.status(400).json({ success: false, message: 'toBank, amount, and type are required' });
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    // Get user's current balance
    const userResult = await pool.query('SELECT balance FROM users WHERE id = $1', [req.user.id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const currentBalance = parseFloat(userResult.rows[0].balance);

    if (currentBalance < amountNum) {
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    // Generate transaction ID
    const transactionId = 'T' + Date.now().toString();

    // Create transaction
    const transactionResult = await pool.query(
      `INSERT INTO transactions (transaction_id, user_id, from_bank, to_bank, amount, type, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING transaction_id as id, from_bank as "fromBank", to_bank as "toBank", amount, type, status, created_at as date`,
      [
        transactionId,
        req.user.id,
        'Central Bank',
        toBank,
        amountNum,
        type,
        'completed'
      ]
    );

    // Update user balance
    const newBalance = currentBalance - amountNum;
    await pool.query('UPDATE users SET balance = $1 WHERE id = $2', [newBalance, req.user.id]);

    res.status(201).json({
      success: true,
      transaction: transactionResult.rows[0],
      newBalance
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Receive funds from beneficiary (credit balance)
router.post('/receive', authenticateToken, async (req, res) => {
  try {
    const { fromBank, amount, type } = req.body;

    if (!fromBank || !amount) {
      return res.status(400).json({ success: false, message: 'fromBank and amount are required' });
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const userResult = await pool.query('SELECT balance FROM users WHERE id = $1', [req.user.id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const currentBalance = parseFloat(userResult.rows[0].balance);
    const transactionId = 'R' + Date.now().toString();

    const transactionResult = await pool.query(
      `INSERT INTO transactions (transaction_id, user_id, from_bank, to_bank, amount, type, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING transaction_id as id, from_bank as "fromBank", to_bank as "toBank", amount, type, status, created_at as date`,
      [
        transactionId,
        req.user.id,
        fromBank,
        'Central Bank',
        amountNum,
        type || 'Incoming Transfer',
        'completed'
      ]
    );

    const newBalance = currentBalance + amountNum;
    await pool.query('UPDATE users SET balance = $1 WHERE id = $2', [newBalance, req.user.id]);

    res.status(201).json({
      success: true,
      transaction: transactionResult.rows[0],
      newBalance
    });
  } catch (error) {
    console.error('Receive funds error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get user's beneficiaries
router.get('/beneficiaries', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, account, bank, email, created_at
       FROM beneficiaries
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, beneficiaries: result.rows });
  } catch (error) {
    console.error('Get beneficiaries error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add beneficiary
router.post('/beneficiaries', authenticateToken, async (req, res) => {
  try {
    const { name, account, bank, email } = req.body;

    if (!name || !account || !bank) {
      return res.status(400).json({ success: false, message: 'Name, account, and bank are required' });
    }

    const result = await pool.query(
      `INSERT INTO beneficiaries (user_id, name, account, bank, email)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, account, bank, email, created_at`,
      [req.user.id, name, account, bank, email || null]
    );

    res.status(201).json({ success: true, beneficiary: result.rows[0] });
  } catch (error) {
    console.error('Add beneficiary error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete beneficiary
router.delete('/beneficiaries/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verify the beneficiary belongs to the user
    const checkResult = await pool.query(
      'SELECT id FROM beneficiaries WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Beneficiary not found' });
    }

    await pool.query('DELETE FROM beneficiaries WHERE id = $1 AND user_id = $2', [id, req.user.id]);

    res.json({ success: true, message: 'Beneficiary deleted successfully' });
  } catch (error) {
    console.error('Delete beneficiary error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

