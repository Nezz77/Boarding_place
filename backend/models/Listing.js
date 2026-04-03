const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    priceUnit: { type: String, enum: ['month', 'semester', 'year'], default: 'month' },
    type: {
      type: String,
      enum: ['studio', 'shared', 'suite', 'ensuite', 'apartment'],
      required: true,
    },
    location: { type: String, required: true },
    address: { type: String, default: '' },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    distanceToCampus: { type: String, default: '' },
    amenities: [{ type: String }],
    images: [{ type: String }], // Cloudinary URLs or local paths
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    featured: { type: Boolean, default: false },
    availability: {
      type: String,
      enum: ['available', 'limited', 'full'],
      default: 'available',
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    reviews: [reviewSchema],
    communityDesc: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
  },
  { timestamps: true }
);

// Structural indexes for sort and filter optimizations (Prevents 32MB Memory limits)
listingSchema.index({ createdAt: -1 });
listingSchema.index({ owner: 1, createdAt: -1 });
listingSchema.index({ featured: 1, createdAt: -1 });

// Text index for search
listingSchema.index({ title: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Listing', listingSchema);
