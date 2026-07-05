const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'Development'
  },
  qty: {
    type: Number,
    required: true,
    min: 0
  },
  rate: {
    type: Number,
    required: true,
    min: 0
  }
});

const invoiceSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },
    invoiceNumber: {
      type: String,
      required: true
    },
    projectName: {
      type: String,
      default: ''
    },
    clientName: {
      type: String,
      required: true
    },
    clientEmail: {
      type: String,
      default: ''
    },
    clientPhone: {
      type: String,
      default: ''
    },
    issueDate: {
      type: String,
      required: true
    },
    dueDate: {
      type: String,
      required: true
    },
    currency: {
      type: String,
      default: '₹'
    },
    items: [invoiceItemSchema],
    subtotal: {
      type: Number,
      required: true,
      default: 0
    },
    discountType: {
      type: String,
      enum: ['percent', 'flat'],
      default: 'percent'
    },
    discountValue: {
      type: Number,
      default: 0
    },
    discountAmount: {
      type: Number,
      default: 0
    },
    grandTotal: {
      type: Number,
      required: true,
      default: 0
    },
    status: {
      type: String,
      enum: ['Paid', 'Sent', 'Unpaid'],
      default: 'Sent'
    },
    paymentMethod: {
      type: String,
      enum: ['hand', 'upi', 'bank', 'none'],
      default: 'none'
    },
    paymentDate: {
      type: String,
      default: ''
    },
    bankName: {
      type: String,
      default: ''
    },
    bankAccount: {
      type: String,
      default: ''
    },
    paymentUpi: {
      type: String,
      default: ''
    },
    paymentUpiApp: {
      type: String,
      default: ''
    },
    termsConditions: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice;
