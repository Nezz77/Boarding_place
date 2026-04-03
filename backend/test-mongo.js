const mongoose = require('mongoose');
require('dotenv').config();
const Listing = require('./models/Listing');
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    try {
      console.log("Connected to MongoDB");
      const listings = await Listing.find().populate('owner');
      console.log("Total listings:", listings.length);
      console.log("Success");
    } catch(err) {
      console.error("Query Error", err);
    }
    process.exit(0);
  })
  .catch(err => {
    console.error("Connect Error", err);
    process.exit(1);
  });
