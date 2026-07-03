const express = require('express');
const { getSales, getSaleById, createSale } = require('../controllers/saleController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .get(protect, getSales)
  .post(protect, createSale);

router.route('/:id')
  .get(protect, getSaleById);

module.exports = router;
