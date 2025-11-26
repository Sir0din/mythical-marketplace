const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  listingId: { type: Number, required: true, unique: true },
  seller: { type: String, required: true, lowercase: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  listingType: { type: String, enum: ['FIXED_PRICE', 'AUCTION', 'SUBSCRIPTION', 'BUNDLE', 'PAY_WHAT_YOU_WANT', 'PRE_ORDER'], required: true },
  priceInUruguoin: { type: String, required: true },
  status: { type: String, enum: ['ACTIVE', 'SOLD', 'CANCELLED', 'COMPLETED'], default: 'ACTIVE' },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  salesCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  ipfsHash: { type: String },
  images: [{ type: String }],
  nftContract: { type: String },
  acceptsAlternativeTokens: { type: Boolean, default: false },
  contractListingId: { type: Number },
  transactionHash: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);
