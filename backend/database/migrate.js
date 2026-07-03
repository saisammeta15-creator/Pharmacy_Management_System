const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function migrate() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'pharmacy_db'
    });

    console.log("Connected to database. Running migrations...");

    // 1. Alter medicines table
    try {
      await connection.query(`
        ALTER TABLE medicines
        ADD COLUMN batch_number VARCHAR(50) AFTER category,
        ADD COLUMN cost_price DECIMAL(10, 2) DEFAULT 0 AFTER batch_number,
        ADD COLUMN manufacturing_date DATE AFTER expiry_date,
        ADD COLUMN description TEXT AFTER manufacturing_date,
        ADD COLUMN low_stock_threshold INT DEFAULT 10 AFTER description;
      `);
      console.log("✅ Expanded 'medicines' table successfully.");
    } catch (err) {
      if (err.code === 'ER_DUP_FIELDNAME') {
        console.log("ℹ️ 'medicines' table already expanded.");
      } else {
        throw err;
      }
    }

    // 2. Create inventory_logs table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS inventory_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        medicine_id INT NOT NULL,
        type ENUM('IN', 'OUT') NOT NULL,
        quantity INT NOT NULL,
        reason VARCHAR(255) NOT NULL,
        reference_id INT, -- e.g., sale_id or supplier_delivery_id
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
      );
    `);
    console.log("✅ Created 'inventory_logs' table.");

    // 3. Create notifications table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        type ENUM('LOW_STOCK', 'OUT_OF_STOCK', 'EXPIRING_SOON', 'SYSTEM') NOT NULL,
        title VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        reference_id INT, -- e.g., medicine_id related to the alert
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Created 'notifications' table.");

    console.log("🎉 All database migrations completed successfully!");

  } catch (error) {
    console.error("❌ Migration failed:", error);
  } finally {
    if (connection) await connection.end();
  }
}

migrate();
