const mongoose = require('mongoose');
require('dotenv').config();
const Listing = require('./models/Listing');

async function fix() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected. Building indexes...");
  try {
    await Listing.syncIndexes(); // Ensures all schema indexes exist
    console.log("Indexes built natively.");
  } catch(e) {
    console.error("Index build failed:", e.message);
  }
  process.exit(0);
}
fix();
