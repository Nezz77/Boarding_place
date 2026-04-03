const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Report = require('../models/Report');
const Message = require('../models/Message');

// --- User Management ---

// @route GET /api/admin/users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 }).allowDiskUse(true);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/admin/users/:id/suspend
router.put('/users/:id/suspend', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Toggle active/suspended
    user.status = user.status === 'suspended' ? 'active' : 'suspended';
    await user.save();
    res.json({ message: `User status changed to ${user.status}`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/admin/users/:id/promote
router.put('/users/:id/promote', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.role = 'admin';
    await user.save();
    res.json({ message: 'User promoted to Admin', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/admin/users/:id
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Cascading Delete: eradicate all listings owned by user first
    await Listing.deleteMany({ owner: user._id });
    await user.deleteOne();
    
    res.json({ message: 'User and all associated listings permanently deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// --- Listing Moderation ---

// @route GET /api/admin/listings
router.get('/listings', protect, adminOnly, async (req, res) => {
  try {
    const listings = await Listing.find({}).populate('owner', 'name email').sort({ createdAt: -1 }).allowDiskUse(true);
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/admin/listings/:id/featured
router.put('/listings/:id/featured', protect, adminOnly, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    listing.featured = !listing.featured;
    await listing.save();
    res.json({ message: `Featured status toggled to ${listing.featured}`, listing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/admin/listings/:id
router.delete('/listings/:id', protect, adminOnly, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    await listing.deleteOne();
    res.json({ message: 'Listing permanently deleted by admin' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// --- Reports Handling ---

// @route GET /api/admin/reports
router.get('/reports', protect, adminOnly, async (req, res) => {
  try {
    // Populate reporter data
    const reports = await Report.find({})
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 })
      .allowDiskUse(true);
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/admin/reports/:id
router.delete('/reports/:id', protect, adminOnly, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    await report.deleteOne();
    res.json({ message: 'Report resolved and deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// --- Support Messaging Hub Handling ---

// @route GET /api/admin/messages
router.get('/messages', protect, adminOnly, async (req, res) => {
  try {
    const messages = await Message.find({}).sort({ createdAt: -1 }).allowDiskUse(true);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PATCH /api/admin/messages/:id/read
router.patch('/messages/:id/read', protect, adminOnly, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    
    // Toggle read status
    message.status = message.status === 'read' ? 'unread' : 'read';
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/admin/messages/:id
router.delete('/messages/:id', protect, adminOnly, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });

    await message.deleteOne();
    res.json({ message: 'Message permanently deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// @route GET /api/admin/unread-count
// @desc Get counts for notifications
router.get('/unread-count', protect, adminOnly, async (req, res) => {
  try {
    const unreadMessages = await Message.countDocuments({ status: 'unread' });
    const openReports = await Report.countDocuments({ status: 'open' });
    res.json({ unreadMessages, openReports, total: unreadMessages + openReports });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Dashboard Stats ---

// @route GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalLandlords = await User.countDocuments({ role: 'landlord' });
    const totalListings = await Listing.countDocuments();
    const openReports = await Report.countDocuments({ status: 'open' });
    const unreadMessages = await Message.countDocuments({ status: 'unread' });

    // Summing all review counts across listings as a proxy for "engagement"
    const listingsWithReviews = await Listing.aggregate([
      { $group: { _id: null, totalEngagement: { $sum: '$reviewCount' } } }
    ]);
    const engagement = listingsWithReviews[0] ? listingsWithReviews[0].totalEngagement : 0;

    res.json({
      totalUsers,
      totalLandlords,
      totalListings,
      totalReports: openReports,
      unreadMessages,
      engagement
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
