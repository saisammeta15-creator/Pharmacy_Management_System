const pool = require('../config/db');

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
const getSales = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*, c.name as customer_name, u.username as user_name 
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN users u ON s.user_id = u.id
      ORDER BY s.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Get single sale with items
// @route   GET /api/sales/:id
// @access  Private
const getSaleById = async (req, res) => {
  try {
    const [sales] = await pool.query(`
      SELECT s.*, c.name as customer_name, c.phone as customer_phone, u.username as user_name 
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.id = ?
    `, [req.params.id]);

    if (sales.length === 0) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    const [items] = await pool.query(`
      SELECT si.*, m.name as medicine_name 
      FROM sale_items si
      LEFT JOIN medicines m ON si.medicine_id = m.id
      WHERE si.sale_id = ?
    `, [req.params.id]);

    res.json({ success: true, data: { ...sales[0], items } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create new sale
// @route   POST /api/sales
// @access  Private
const createSale = async (req, res) => {
  const { customer_id, items, tax, discount, total_amount, net_amount } = req.body;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Insert sale
    const [saleResult] = await connection.query(`
      INSERT INTO sales (customer_id, user_id, total_amount, tax, discount, net_amount)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [customer_id || null, req.user.id, total_amount, tax, discount, net_amount]);

    const saleId = saleResult.insertId;

    // Insert items & update medicine stock
    for (let item of items) {
      await connection.query(`
        INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, total_price)
        VALUES (?, ?, ?, ?, ?)
      `, [saleId, item.medicine_id, item.quantity, item.unit_price, item.total_price]);

      // Deduct stock
      await connection.query(`
        UPDATE medicines SET quantity = quantity - ? WHERE id = ?
      `, [item.quantity, item.medicine_id]);

      // Log inventory OUT
      await connection.query(`
        INSERT INTO inventory_logs (medicine_id, type, quantity, reason, reference_id)
        VALUES (?, 'OUT', ?, 'Sale', ?)
      `, [item.medicine_id, item.quantity, saleId]);
    }

    await connection.commit();

    // Trigger notification check
    const notificationController = require('./notificationController');
    if (notificationController.triggerStockAlerts) {
      notificationController.triggerStockAlerts(pool).catch(err => console.error(err));
    }

    res.status(201).json({ success: true, data: { id: saleId } });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error during sale creation' });
  } finally {
    connection.release();
  }
};

module.exports = {
  getSales,
  getSaleById,
  createSale
};
