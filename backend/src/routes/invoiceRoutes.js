const express = require('express');
const { getInvoices, saveInvoice, deleteInvoice } = require('../controllers/invoiceController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply JWT verification middleware to protect all invoice routes
router.use(protect);

router.get('/', getInvoices);
router.post('/', saveInvoice);
router.delete('/:id', deleteInvoice);

module.exports = router;
