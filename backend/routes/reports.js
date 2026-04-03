const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Report = require('../models/Report');

// @route POST /api/reports
router.post('/', protect, async (req, res) => {
  try {
    const { targetType, targetId, targetUrl, reason, description } = req.body;
    
    if (!targetType || !targetId || !reason || !description) {
      return res.status(400).json({ message: 'Please provide all report fields' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetId,
      targetUrl,
      reason,
      description,
      status: 'open',
    });

    res.status(201).json({ message: 'Report submitted successfully', report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
