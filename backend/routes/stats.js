const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');
const Order = require('../models/Order');
const User = require('../models/User');

// Get marketplace stats
router.get('/marketplace', async (req, res) => {
  try {
    const totalListings = await Listing.countDocuments({ status: 'ACTIVE' });
    const totalOrders = await Order.countDocuments({ status: 'COMPLETED' });
    const totalUsers = await User.countDocuments();
    
    const orders = await Order.find({ status: 'COMPLETED' });
    const totalVolume = orders.reduce((sum, order) => sum + BigInt(order.amount), 0n);
    
    const activeListings = await Listing.countDocuments({ status: 'ACTIVE' });
    const soldListings = await Listing.countDocuments({ status: 'SOLD' });
    
    res.json({
      totalListings,
      totalOrders,
      totalUsers,
      totalVolume: totalVolume.toString(),
      activeListings,
      soldListings,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get seller stats
router.get('/seller/:address', async (req, res) => {
  try {
    const seller = req.params.address.toLowerCase();
    
    const listings = await Listing.find({ seller, status: 'SOLD' });
    const orders = await Order.find({ seller, status: 'COMPLETED' });
    
    const totalSales = orders.length;
    const totalEarned = orders.reduce((sum, order) => sum + BigInt(order.amount), 0n);
    
    const ratings = orders.filter(o => o.rating).map(o => o.rating);
    const avgRating = ratings.length > 0 
      ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2)
      : 0;
    
    res.json({
      seller,
      totalSales,
      totalEarned: totalEarned.toString(),
      totalListings: listings.length,
      avgRating,
      reviewCount: ratings.length,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get buyer stats
router.get('/buyer/:address', async (req, res) => {
  try {
    const buyer = req.params.address.toLowerCase();
    
    const orders = await Order.find({ buyer, status: 'COMPLETED' });
    
    const totalPurchases = orders.length;
    const totalSpent = orders.reduce((sum, order) => sum + BigInt(order.amount), 0n);
    
    const ratings = orders.filter(o => o.rating).map(o => o.rating);
    const avgRating = ratings.length > 0 
      ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2)
      : 0;
    
    res.json({
      buyer,
      totalPurchases,
      totalSpent: totalSpent.toString(),
      avgRating,
      reviewCount: ratings.length,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get top sellers
router.get('/top/sellers', async (req, res) => {
  try {
    const topSellers = await Order.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { 
          _id: '$seller',
          sales: { $sum: 1 },
          earned: { $sum: { $toDecimal: '$amount' } }
        }
      },
      { $sort: { sales: -1 } },
      { $limit: 10 }
    ]);
    
    res.json(topSellers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
