const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { protect, landlordOnly } = require('../middleware/auth');
const Listing = require('../models/Listing');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = multer.memoryStorage();
const upload = multer({ 
  storage, 
  limits: { 
    fileSize: 10 * 1024 * 1024, // 10MB per file
    fieldSize: 25 * 1024 * 1024  // 25MB for non-file fields
  } 
});

// Helper: Upload buffer to Cloudinary
const uploadToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

// @route GET /api/listings
router.get('/', async (req, res) => {
  try {
    const { type, minPrice, maxPrice, location, search, page = 1, limit = 12 } = req.query;
    const query = {};
    if (type) query.type = type;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) query.$text = { $search: search };

    const total = await Listing.countDocuments(query);
    const listings = await Listing.find(query)
      .populate('owner', 'name avatar')
      .sort({ createdAt: -1 })
      .allowDiskUse(true)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ listings, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/listings/featured
router.get('/featured', async (req, res) => {
  try {
    const listings = await Listing.find({ featured: true })
      .populate('owner', 'name avatar')
      .limit(6);
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/listings/mine
router.get('/mine', protect, landlordOnly, async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .allowDiskUse(true);
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/listings/:id
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('owner', 'name avatar email');
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/listings
router.post('/', protect, landlordOnly, upload.array('images', 5), async (req, res) => {
  try {
    const {
      title, description, price, priceUnit, type,
      location, address, lat, lng, distanceToCampus,
      amenities, communityDesc, availability,
      contactPhone, contactEmail,
    } = req.body;

    let imageUrls = [];

    // Upload images to Cloudinary if credentials configured
    if (
      req.files?.length &&
      process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name'
    ) {
      imageUrls = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer, 'boarding_finder'))
      );
      imageUrls = imageUrls.map((r) => r.secure_url);
    } else if (req.files?.length) {
      // Fallback: base64 data URLs for demo (not for production)
      imageUrls = req.files.map(
        (f) => `data:${f.mimetype};base64,${f.buffer.toString('base64')}`
      );
    }

    const listing = await Listing.create({
      title, description,
      price: Number(price),
      priceUnit: priceUnit || 'month',
      type, location, address,
      lat: lat ? Number(lat) : null,
      lng: lng ? Number(lng) : null,
      distanceToCampus,
      amenities: amenities ? JSON.parse(amenities) : [],
      images: imageUrls,
      owner: req.user._id,
      communityDesc,
      availability: availability || 'available',
      contactPhone: contactPhone || '',
      contactEmail: contactEmail || '',
    });

    res.status(201).json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/listings/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (listing.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await listing.deleteOne();
    res.json({ message: 'Listing removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/listings/:id
router.put('/:id', protect, landlordOnly, upload.array('images', 10), async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (listing.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    const {
      title, description, price, priceUnit, type,
      location, address, lat, lng, distanceToCampus,
      amenities, communityDesc, availability,
      contactPhone, contactEmail, keepImages
    } = req.body;

    // Handle Text Fields
    if (title) listing.title = title;
    if (description) listing.description = description;
    if (price !== undefined) listing.price = Number(price);
    if (priceUnit) listing.priceUnit = priceUnit;
    if (type) listing.type = type;
    if (location) listing.location = location;
    if (address !== undefined) listing.address = address;
    if (lat !== undefined) listing.lat = lat ? Number(lat) : null;
    if (lng !== undefined) listing.lng = lng ? Number(lng) : null;
    if (distanceToCampus !== undefined) listing.distanceToCampus = distanceToCampus;
    if (amenities) listing.amenities = typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
    if (communityDesc !== undefined) listing.communityDesc = communityDesc;
    if (availability !== undefined) listing.availability = availability;
    if (contactPhone !== undefined) listing.contactPhone = contactPhone;
    if (contactEmail !== undefined) listing.contactEmail = contactEmail;
    
    // Handle Images
    let finalImages = [];
    if (keepImages) {
      finalImages = typeof keepImages === 'string' ? JSON.parse(keepImages) : keepImages;
    }
    
    // Upload new ones
    if (req.files?.length) {
      let newImageUrls = [];
      if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name') {
        newImageUrls = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer, 'boarding_finder')));
        newImageUrls = newImageUrls.map(r => r.secure_url);
      } else {
        newImageUrls = req.files.map(f => `data:${f.mimetype};base64,${f.buffer.toString('base64')}`);
      }
      finalImages = [...finalImages, ...newImageUrls];
    }
    
    // Only update listing.images if there ARE final images or if keepImages was passed as an empty array (indicating delete all)
    if (keepImages || req.files?.length) {
      listing.images = finalImages;
    }
    
    await listing.save();
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/listings/:id/reviews
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    if (req.user.role === 'landlord') {
      return res.status(403).json({ message: 'Landlords cannot leave reviews.' });
    }

    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    // Check if duplicate
    const alreadyReviewed = listing.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this property.' });
    }

    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Please provide both a rating and a comment.' });
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment
    };

    listing.reviews.push(review);
    listing.reviewCount = listing.reviews.length;
    listing.rating = listing.reviews.reduce((acc, item) => item.rating + acc, 0) / listing.reviews.length;

    await listing.save();
    
    // We send back exactly what the frontend needs to update state without refreshing
    res.status(201).json({ 
      message: 'Review posted successfully!', 
      review, 
      rating: listing.rating, 
      reviewCount: listing.reviewCount 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
