const Invoice = require('../models/Invoice');
const logger = require('../utils/logger');

// Retrieve all invoices
const getInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: invoices.length,
      data: invoices
    });
  } catch (error) {
    next(error);
  }
};

// Create or update an invoice
const saveInvoice = async (req, res, next) => {
  try {
    const invoiceData = req.body;
    const { id } = invoiceData;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invoice ID is required'
      });
    }

    // Find and update if exists (upsert)
    const invoice = await Invoice.findOneAndUpdate(
      { id },
      invoiceData,
      { new: true, upsert: true, runValidators: true }
    );

    logger.info(`Invoice Event: Saved invoice ${invoice.invoiceNumber} (ID: ${id})`);

    res.status(200).json({
      success: true,
      message: 'Invoice saved successfully',
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

// Delete an invoice
const deleteInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await Invoice.findOneAndDelete({ id });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    logger.info(`Invoice Event: Deleted invoice with ID ${id}`);

    res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInvoices,
  saveInvoice,
  deleteInvoice
};
