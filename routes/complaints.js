const express = require('express');
const { pool } = require('../db');
const { authenticateToken, authenticateAdmin } = require('../middleware/authentication');

const router = express.Router();

// Submit a complaint (requires user authentication)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { subject, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Subject and message are required' });
    }

    // Get user info
    const userResult = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [req.user.id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const user = userResult.rows[0];

    // Insert complaint
    const result = await pool.query(
      `INSERT INTO complaints (user_id, user_name, user_email, subject, message, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, user_id, user_name, user_email, subject, message, status, created_at`,
      [user.id, user.name, user.email, subject, message]
    );

    res.status(201).json({
      success: true,
      complaint: result.rows[0],
      message: 'Complaint submitted successfully'
    });
  } catch (error) {
    console.error('Submit complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get user's own complaints
router.get('/my-complaints', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, subject, message, status, created_at
       FROM complaints
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, complaints: result.rows });
  } catch (error) {
    console.error('Get user complaints error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


module.exports = router;

