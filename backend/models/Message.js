const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['unread', 'read'], default: 'unread' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional: link to a registered user
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);
