const express = require('express');
const { pool } = require('../db');
const { authenticateAdmin } = require('../middleware/authentication');

const router = express.Router();

// Get all users (admin only)
router.get('/users', authenticateAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, username, email, cnic, contact_number, account_type, 
       account_number, iban, balance, status, role, created_at
       FROM users
       ORDER BY created_at DESC`
    );

    res.json({ success: true, users: result.rows });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete a user (admin only)
router.delete('/users/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const userCheck = await pool.query('SELECT id, name FROM users WHERE id = $1', [id]);
    if (userCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await pool.query('DELETE FROM beneficiaries WHERE user_id = $1', [id]);

    await pool.query('DELETE FROM transactions WHERE user_id = $1', [id]);

    await pool.query('DELETE FROM users WHERE id = $1', [id]);


    res.json({ 
      success: true, 
      message: `User ${userCheck.rows[0].name} deleted successfully` 
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all transactions (admin only - with user info)
router.get('/transactions', authenticateAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        t.transaction_id as id,
        t.user_id as "userId",
        u.name as "userName",
        u.email as "userEmail",
        t.from_bank as "fromBank",
        t.to_bank as "toBank",
        t.amount,
        t.type,
        t.status,
        t.created_at as date
       FROM transactions t
       LEFT JOIN users u ON t.user_id = u.id
       ORDER BY t.created_at DESC
       LIMIT 500`
    );

    res.json({ success: true, transactions: result.rows });
  } catch (error) {
    console.error('Get all transactions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete a transaction (admin only)
router.delete('/transactions/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if transaction exists
    const transactionCheck = await pool.query(
      'SELECT transaction_id, user_id, amount, type FROM transactions WHERE transaction_id = $1',
      [id]
    );

    if (transactionCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const transaction = transactionCheck.rows[0];

    // If it's a transfer (outgoing), we need to restore the balance
    if (transaction.type === 'Transfer') {
      const userResult = await pool.query('SELECT balance FROM users WHERE id = $1', [transaction.user_id]);
      if (userResult.rows.length > 0) {
        const currentBalance = parseFloat(userResult.rows[0].balance);
        const newBalance = currentBalance + parseFloat(transaction.amount);
        await pool.query('UPDATE users SET balance = $1 WHERE id = $2', [newBalance, transaction.user_id]);
      }
    } 
    // If it's an incoming transfer, we need to deduct the balance
    else if (transaction.type === 'Incoming Transfer') {
      const userResult = await pool.query('SELECT balance FROM users WHERE id = $1', [transaction.user_id]);
      if (userResult.rows.length > 0) {
        const currentBalance = parseFloat(userResult.rows[0].balance);
        const newBalance = Math.max(0, currentBalance - parseFloat(transaction.amount));
        await pool.query('UPDATE users SET balance = $1 WHERE id = $2', [newBalance, transaction.user_id]);
      }
    }

    // Delete the transaction
    await pool.query('DELETE FROM transactions WHERE transaction_id = $1', [id]);

    res.json({ 
      success: true, 
      message: 'Transaction deleted successfully' 
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all complaints (admin only)
router.get('/complaints', authenticateAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, user_name, user_email, subject, message, status, created_at
       FROM complaints
       ORDER BY created_at DESC`
    );

    res.json({ success: true, complaints: result.rows });
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update complaint status (admin only)
router.put('/complaints/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'in_progress', 'resolved', 'closed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Valid status is required' });
    }

    const result = await pool.query(
      `UPDATE complaints 
       SET status = $1 
       WHERE id = $2
       RETURNING id, user_id, user_name, user_email, subject, message, status, created_at`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.json({
      success: true,
      complaint: result.rows[0],
      message: 'Complaint status updated successfully'
    });
  } catch (error) {
    console.error('Update complaint status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete complaint (admin only)
router.delete('/complaints/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM complaints WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

