const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @route POST /api/users/save/:listingId — toggle save/unsave
router.post('/save/:listingId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const listingId = req.params.listingId;
    const isSaved = user.savedListings.some((id) => id.toString() === listingId);

    if (isSaved) {
      user.savedListings = user.savedListings.filter((id) => id.toString() !== listingId);
    } else {
      user.savedListings.push(listingId);
    }
    await user.save();
    res.json({ savedListings: user.savedListings, saved: !isSaved });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/users/saved — get user's saved listings
router.get('/saved', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedListings',
      populate: { path: 'owner', select: 'name avatar' },
    });
    res.json(user.savedListings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/users/profile — update user profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, email, currentPassword, newPassword, preferredCurrency } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;
    if (preferredCurrency) user.preferredCurrency = preferredCurrency;

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password required to set a new one' });
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ message: 'Incorrect current password' });
      }
      user.password = newPassword;
    }

    const updatedUser = await user.save();
    
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      preferredCurrency: updatedUser.preferredCurrency,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
