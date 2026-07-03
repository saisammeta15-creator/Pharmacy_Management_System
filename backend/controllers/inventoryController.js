const pool = require('../config/db');

// @desc    Get inventory logs
// @route   GET /api/inventory/logs
// @access  Private
const getInventoryLogs = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT il.*, m.name as medicine_name, m.batch_number
      FROM inventory_logs il
      JOIN medicines m ON il.medicine_id = m.id
      ORDER BY il.created_at DESC
      LIMIT 100
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
  getInventoryLogs
};
