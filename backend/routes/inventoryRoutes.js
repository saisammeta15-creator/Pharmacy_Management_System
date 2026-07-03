const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/logs', protect, inventoryController.getInventoryLogs);

module.exports = router;
