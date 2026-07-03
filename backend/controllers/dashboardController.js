const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pharmacy_db'
};

const getDashboardMetrics = async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    // Get total medicines
    const [medicinesRows] = await connection.query('SELECT COUNT(*) as total FROM medicines');
    const totalMedicines = medicinesRows[0].total;

    // Get total sales revenue
    const [salesRows] = await connection.query('SELECT SUM(total_amount) as total FROM sales');
    const totalSalesRevenue = salesRows[0].total || 0;

    // Get low stock count
    const [lowStockRows] = await connection.query('SELECT COUNT(*) as total FROM medicines WHERE quantity <= low_stock_threshold');
    const lowStockCount = lowStockRows[0].total;

    // Get out of stock count
    const [outOfStockRows] = await connection.query('SELECT COUNT(*) as total FROM medicines WHERE quantity = 0');
    const outOfStockCount = outOfStockRows[0].total;

    // Get 7-day sales trend
    const [trendRows] = await connection.query(`
      SELECT DATE(created_at) as date, SUM(total_amount) as sales 
      FROM sales 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) 
      GROUP BY DATE(created_at) 
      ORDER BY DATE(created_at) ASC
    `);

    // Format trend data for frontend charts
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const formattedTrend = trendRows.map(row => {
      const d = new Date(row.date);
      return {
        name: days[d.getDay()],
        sales: parseFloat(row.sales)
      };
    });

    // Get expiring soon
    const [expiringRows] = await connection.query(`
      SELECT name, quantity as stock, DATEDIFF(expiry_date, CURDATE()) as days_left
      FROM medicines
      WHERE expiry_date IS NOT NULL AND expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
      ORDER BY expiry_date ASC
      LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        totalMedicines,
        totalSalesRevenue,
        lowStockCount,
        outOfStockCount,
        salesTrend: formattedTrend,
        expiringSoon: expiringRows
      }
    });

  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    if (connection) await connection.end();
  }
};

module.exports = {
  getDashboardMetrics
};
