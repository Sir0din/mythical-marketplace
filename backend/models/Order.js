const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: { type: Number, required: true, unique: true },
  listingId: { type: Number, required: true },
  buyer: { type: String, required: true, lowercase: true },
  seller: { type: String, required: true, lowercase: true },
  amount: { type: String, required: true },
  status: { type: String, enum: ['PENDING', 'ESCROWED', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'DISPUTED', 'REFUNDED'], default: 'PENDING' },
  deliveryConfirmed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  deliveryDeadline: { type: Date },
  transactionHash: { type: String },
  disputeReason: { type: String },
  rating: { type: Number }, // 1-5 stars
  review: { type: String },
  contractOrderId: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
