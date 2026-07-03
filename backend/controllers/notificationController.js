const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pharmacy_db'
};

const getNotifications = async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 20');
    
    // Also count unread
    const [unreadRows] = await connection.query('SELECT COUNT(*) as unread FROM notifications WHERE is_read = FALSE');
    
    res.json({
      success: true,
      data: rows,
      unreadCount: unreadRows[0].unread
    });
  } catch (error) {
    console.error("Fetch notifications error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    if (connection) await connection.end();
  }
};

const markAsRead = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    connection = await mysql.createConnection(dbConfig);
    await connection.query('UPDATE notifications SET is_read = TRUE WHERE id = ?', [id]);
    res.json({ success: true, message: 'Marked as read' });
  } catch (error) {
    console.error("Mark notification error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    if (connection) await connection.end();
  }
};

const triggerStockAlerts = async (connection) => {
  // Logic to generate notifications if stock is low or out
  // We can call this from medicine/sale controllers
  const [lowStock] = await connection.query('SELECT id, name, quantity, low_stock_threshold FROM medicines WHERE quantity <= low_stock_threshold AND quantity > 0');
  
  for (const med of lowStock) {
    // Check if unread alert already exists to avoid spam
    const [existing] = await connection.query('SELECT id FROM notifications WHERE type = "LOW_STOCK" AND reference_id = ? AND is_read = FALSE', [med.id]);
    if (existing.length === 0) {
      await connection.query('INSERT INTO notifications (type, title, message, reference_id) VALUES (?, ?, ?, ?)', [
        'LOW_STOCK', 'Low Stock Alert', `${med.name} is running low (${med.quantity} remaining).`, med.id
      ]);
    }
  }

  const [outOfStock] = await connection.query('SELECT id, name FROM medicines WHERE quantity = 0');
  for (const med of outOfStock) {
    const [existing] = await connection.query('SELECT id FROM notifications WHERE type = "OUT_OF_STOCK" AND reference_id = ? AND is_read = FALSE', [med.id]);
    if (existing.length === 0) {
      await connection.query('INSERT INTO notifications (type, title, message, reference_id) VALUES (?, ?, ?, ?)', [
        'OUT_OF_STOCK', 'Out of Stock Alert', `${med.name} is completely out of stock.`, med.id
      ]);
    }
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  triggerStockAlerts
};
