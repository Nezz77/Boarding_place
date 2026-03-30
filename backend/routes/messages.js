const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// @route POST /api/messages
// @desc  Send a contact message
// @access Public
router.post('/', async (req, res) => {
  const { name, email, message, userId } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const newMessage = new Message({
      name,
      email,
      message,
      user: userId || null, // Optional: link to account
    });

    await newMessage.save();
    res.status(201).json({ message: 'Thank you! Your message has been sent successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
