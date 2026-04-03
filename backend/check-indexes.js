const mongoose = require('mongoose');
require('dotenv').config();
const Listing = require('./models/Listing');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const indexes = await Listing.collection.indexes();
  console.log(JSON.stringify(indexes, null, 2));
  process.exit(0);
}
check();
