const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get user profile
router.get('/:address', async (req, res) => {
  try {
    const user = await User.findOne({ walletAddress: req.params.address.toLowerCase() });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create or update user profile
router.post('/', async (req, res) => {
  try {
    const { walletAddress, username, email, bio, profileImage } = req.body;
    
    if (!walletAddress) return res.status(400).json({ error: 'Wallet address required' });
    
    let user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
    
    if (!user) {
      user = new User({
        walletAddress: walletAddress.toLowerCase(),
        username,
        email,
        bio,
        profileImage
      });
    } else {
      if (username) user.username = username;
      if (email) user.email = email;
      if (bio) user.bio = bio;
      if (profileImage) user.profileImage = profileImage;
      user.lastLogin = new Date();
    }
    
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/:address', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { walletAddress: req.params.address.toLowerCase() },
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark user as seller
router.patch('/:address/become-seller', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { walletAddress: req.params.address.toLowerCase() },
      { isSeller: true },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user stats
router.get('/:address/stats', async (req, res) => {
  try {
    const user = await User.findOne({ walletAddress: req.params.address.toLowerCase() });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json({
      reputation: user.reputation,
      totalSales: user.totalSales,
      totalPurchases: user.totalPurchases,
      cashbackEarned: user.cashbackEarned,
      isSeller: user.isSeller,
      verified: user.verified
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
