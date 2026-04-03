const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Application = require('../models/Application');
const Listing = require('../models/Listing');

// @route POST /api/applications
// @desc Create a new visit request/application
router.post('/', protect, async (req, res) => {
  try {
    const { listingId, visitDate, visitTime, message } = req.body;

    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    const application = await Application.create({
      student: req.user._id,
      listing: listingId,
      landlord: listing.owner,
      visitDate,
      visitTime,
      message,
      landlordHasUnread: true, // New request is unread for landlord
      chat: [{ sender: req.user._id, text: message }]
    });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/applications/mine
// @desc Get applications submitted by the current student
router.get('/mine', protect, async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('listing', 'title location images price priceUnit')
      .populate('landlord', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/applications/landlord
// @desc Get applications received by the current landlord
router.get('/landlord', protect, async (req, res) => {
  try {
    const applications = await Application.find({ landlord: req.user._id })
      .populate('listing', 'title location')
      .populate('student', 'name avatar email')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/applications/unread-count
// @desc Get count of unread applications for current user
router.get('/unread-count', protect, async (req, res) => {
  try {
    const query = req.user.role === 'landlord' 
      ? { landlord: req.user._id, landlordHasUnread: true }
      : { student: req.user._id, studentHasUnread: true };
    
    const count = await Application.countDocuments(query);
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/applications/:id
// @desc Get a specific application with full chat
router.get('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('listing', 'title location images price priceUnit')
      .populate('student', 'name avatar email')
      .populate('landlord', 'name avatar email')
      .populate('chat.sender', 'name avatar');
    
    if (!application) return res.status(404).json({ message: 'Application not found' });
    
    // Authorization check
    if (application.student._id.toString() !== req.user._id.toString() && 
        application.landlord._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/applications/:id/chat
// @desc Add a message to the application chat
router.post('/:id/chat', protect, async (req, res) => {
  try {
    const { text } = req.body;
    const application = await Application.findById(req.params.id);
    
    if (!application) return res.status(404).json({ message: 'Application not found' });

    // Authorization check
    if (application.student.toString() !== req.user._id.toString() && 
        application.landlord.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const newMessage = {
      sender: req.user._id,
      text,
      timestamp: new Date()
    };

    application.chat.push(newMessage);
    
    // Set unread flag for recipient
    if (application.student.toString() === req.user._id.toString()) {
      application.landlordHasUnread = true;
    } else {
      application.studentHasUnread = true;
    }

    await application.save();

    // Populate sender for the response
    const savedApp = await Application.findById(req.params.id).populate('chat.sender', 'name avatar');
    res.json(savedApp.chat[savedApp.chat.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/applications/:id/read
// @desc Mark application as read by current user
router.put('/:id/read', protect, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (req.user.role === 'landlord') {
      application.landlordHasUnread = false;
    } else {
      application.studentHasUnread = false;
    }

    await application.save();
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/applications/:id/status
// @desc Update application status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id);
    
    if (!application) return res.status(404).json({ message: 'Application not found' });

    // Only landlord can approve/decline
    if (application.landlord.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only landlords can update application status' });
    }

    application.status = status;
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
