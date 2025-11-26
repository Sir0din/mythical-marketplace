const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// Get all orders
router.get('/', async (req, res) => {
  try {
    const { buyer, seller, status, limit = 20, page = 1 } = req.query;
    
    let query = {};
    if (buyer) query.buyer = buyer.toLowerCase();
    if (seller) query.seller = seller.toLowerCase();
    if (status) query.status = status;
    
    const orders = await Order.find(query)
      .limit(limit)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Order.countDocuments(query);
    
    res.json({ 
      orders, 
      total, 
      pages: Math.ceil(total / limit),
      currentPage: page 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create order
router.post('/', async (req, res) => {
  try {
    const { listingId, buyer, seller, amount } = req.body;
    
    if (!listingId || !buyer || !seller || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const lastOrder = await Order.findOne().sort({ orderId: -1 });
    const nextId = lastOrder ? lastOrder.orderId + 1 : 1;
    
    const order = new Order({
      orderId: nextId,
      listingId,
      buyer: buyer.toLowerCase(),
      seller: seller.toLowerCase(),
      amount,
      status: 'PENDING',
      deliveryDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    });
    
    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id },
      { status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Confirm delivery
router.patch('/:id/confirm-delivery', async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id },
      { deliveryConfirmed: true, status: 'DELIVERED' },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rate order
router.patch('/:id/rate', async (req, res) => {
  try {
    const { rating, review } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be 1-5' });
    }
    
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id },
      { rating, review },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
