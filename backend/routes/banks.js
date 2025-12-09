const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/authentication');

const router = express.Router();

// Get all banks
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        bank_id as id,
        name,
        country,
        assets,
        joined_date as "joinedDate"
       FROM banks
       ORDER BY assets DESC`
    );

    res.json({ success: true, banks: result.rows });
  } catch (error) {
    console.error('Get banks error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add new bank (admin only or for linking)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, country, assets, joinedDate } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Bank name is required' });
    }

    // Generate bank ID
    const bankId = 'B' + String(Math.floor(Math.random() * 10000)).padStart(3, '0');

    const result = await pool.query(
      `INSERT INTO banks (bank_id, name, country, assets, joined_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING bank_id as id, name, country, assets, joined_date as "joinedDate"`,
      [
        bankId,
        name,
        country || null,
        assets ? parseFloat(assets) : null,
        joinedDate || new Date().toISOString().split('T')[0]
      ]
    );

    res.status(201).json({ success: true, bank: result.rows[0] });
  } catch (error) {
    console.error('Add bank error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

