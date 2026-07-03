const pool = require('../config/db');

// @desc    Get all medicines
// @route   GET /api/medicines
// @access  Private
const getMedicines = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT m.*, s.name as supplier_name 
      FROM medicines m
      LEFT JOIN suppliers s ON m.supplier_id = s.id
      ORDER BY m.name ASC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Get single medicine
// @route   GET /api/medicines/:id
// @access  Private
const getMedicineById = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT m.*, s.name as supplier_name 
      FROM medicines m
      LEFT JOIN suppliers s ON m.supplier_id = s.id
      WHERE m.id = ?
    `, [req.params.id]);
    
    if (rows.length > 0) {
      res.json({ success: true, data: rows[0] });
    } else {
      res.status(404).json({ success: false, message: 'Medicine not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create medicine
// @route   POST /api/medicines
// @access  Private
const createMedicine = async (req, res) => {
  const { name, category, batch_number, cost_price, price, quantity, expiry_date, manufacturing_date, description, low_stock_threshold, supplier_id } = req.body;
  const dbConnection = await pool.getConnection();
  try {
    await dbConnection.beginTransaction();

    const [result] = await dbConnection.query(`
      INSERT INTO medicines (name, category, batch_number, cost_price, price, quantity, expiry_date, manufacturing_date, description, low_stock_threshold, supplier_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, category, batch_number, cost_price || 0, price, quantity || 0, expiry_date || null, manufacturing_date || null, description || '', low_stock_threshold || 10, supplier_id || null]);
    
    const newMedicineId = result.insertId;

    if (quantity > 0) {
      await dbConnection.query(`
        INSERT INTO inventory_logs (medicine_id, type, quantity, reason)
        VALUES (?, 'IN', ?, 'Initial Stock')
      `, [newMedicineId, quantity]);
    }

    await dbConnection.commit();
    res.status(201).json({ success: true, data: { id: newMedicineId, ...req.body } });
  } catch (error) {
    await dbConnection.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  } finally {
    dbConnection.release();
  }
};

// @desc    Update medicine
// @route   PUT /api/medicines/:id
// @access  Private
const updateMedicine = async (req, res) => {
  const { name, category, batch_number, cost_price, price, quantity, expiry_date, manufacturing_date, description, low_stock_threshold, supplier_id } = req.body;
  const dbConnection = await pool.getConnection();
  try {
    await dbConnection.beginTransaction();

    // Get current stock
    const [oldMed] = await dbConnection.query('SELECT quantity FROM medicines WHERE id = ?', [req.params.id]);
    if (oldMed.length === 0) {
      dbConnection.release();
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    const oldQuantity = oldMed[0].quantity;
    const qtyDiff = quantity - oldQuantity;

    const [result] = await dbConnection.query(`
      UPDATE medicines
      SET name = ?, category = ?, batch_number = ?, cost_price = ?, price = ?, quantity = ?, expiry_date = ?, manufacturing_date = ?, description = ?, low_stock_threshold = ?, supplier_id = ?
      WHERE id = ?
    `, [name, category, batch_number, cost_price, price, quantity, expiry_date, manufacturing_date, description, low_stock_threshold, supplier_id, req.params.id]);

    if (qtyDiff !== 0) {
      const type = qtyDiff > 0 ? 'IN' : 'OUT';
      await dbConnection.query(`
        INSERT INTO inventory_logs (medicine_id, type, quantity, reason)
        VALUES (?, ?, ?, 'Manual Stock Update')
      `, [req.params.id, type, Math.abs(qtyDiff)]);
    }

    await dbConnection.commit();
    
    // Trigger notification check (lazy loaded to prevent blocking)
    const notificationController = require('./notificationController');
    if (notificationController.triggerStockAlerts) {
      notificationController.triggerStockAlerts(pool).catch(err => console.error(err));
    }

    res.json({ success: true, message: 'Medicine updated successfully' });
  } catch (error) {
    await dbConnection.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  } finally {
    dbConnection.release();
  }
};

// @desc    Delete medicine
// @route   DELETE /api/medicines/:id
// @access  Private/Admin
const deleteMedicine = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM medicines WHERE id = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }
    
    res.json({ success: true, message: 'Medicine removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
  getMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine
};
