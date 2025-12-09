const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/authentication');

const router = express.Router();

// Get user account details
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, username, email, cnic, contact_number, account_type, account_number, iban, balance, status, role, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    res.json({ success: true, account: result.rows[0] });
  } catch (error) {
    console.error('Get account error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update user account details
router.put('/', authenticateToken, async (req, res) => {
  try {
    const { name, email, contactNumber, address } = req.body;
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (name) {
      updates.push(`name = $${paramCount++}`);
      values.push(name);
    }
    if (email) {
      // Check if email is already taken by another user
      const emailCheck = await pool.query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, req.user.id]);
      if (emailCheck.rows.length > 0) {
        return res.status(400).json({ success: false, message: 'Email already in use' });
      }
      updates.push(`email = $${paramCount++}`);
      values.push(email);
    }
    if (contactNumber) {
      updates.push(`contact_number = $${paramCount++}`);
      values.push(contactNumber);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(req.user.id);

    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id, name, username, email, cnic, contact_number, account_type, account_number, iban, balance, status, role, created_at, updated_at`;

    const result = await pool.query(query, values);

    res.json({ success: true, account: result.rows[0] });
  } catch (error) {
    console.error('Update account error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

