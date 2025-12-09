const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');

const router = express.Router();

// 1️⃣ CHECK EMAIL
router.post('/check-email', async (req, res) => {
  try {
    const { email } = req.body;

    const result = await pool.query(
      `SELECT id FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.json({
        success: false,
        message: "Email not found"
      });
    }

    res.json({
      success: true,
      userId: result.rows[0].id
    });

  } catch (error) {
    console.error("Error checking email:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 2️⃣ RESET PASSWORD
router.post('/reset', async (req, res) => {
  try {
    const { userId, newPassword } = req.body;

    const hashed = await bcrypt.hash(newPassword, 10);

    await pool.query(
      `UPDATE users SET password = $1 WHERE id = $2`,
      [hashed, userId]
    );

    res.json({
      success: true,
      message: "Password updated successfully"
    });

  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
