const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');

/**
 * Parses user prompt for keywords:
 * - Location: "Kensington", "Downtown", etc.
 * - Price: "$900", "800", etc.
 * - Type: "studio", "shared", etc.
 * - Amenities: "wifi", "gym", etc.
 */
function parsePrompt(prompt) {
  const p = prompt.toLowerCase();
  const filters = {};

  // Extract Price
  const priceMatch = p.match(/(?:under|below|around|\$)\s*(\d{3,4})/);
  if (priceMatch) filters.maxPrice = Number(priceMatch[1]);

  // Extract Type
  const types = ['studio', 'shared', 'suite', 'ensuite', 'apartment'];
  types.forEach(t => { if (p.includes(t)) filters.type = t; });

  // Extract Amenities
  const amenities = ['wifi', 'gym', 'parking', 'kitchen', 'laundry', 'ac', 'pool'];
  const matchedAmenities = amenities.filter(a => p.includes(a));
  if (matchedAmenities.length) filters.amenities = matchedAmenities;

  // Extract common locations (simple regex for now)
  const locations = ['kensington', 'downtown', 'campus', 'city', 'heights', 'nebula', 'avenue'];
  locations.forEach(l => { if (p.includes(l)) filters.location = l; });

  return filters;
}

// @route POST /api/ai/assistant
router.post('/assistant', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ message: 'Prompt is required' });

    const filters = parsePrompt(prompt);
    const query = {};

    if (filters.type) query.type = filters.type;
    if (filters.location) query.location = { $regex: filters.location, $options: 'i' };
    if (filters.maxPrice) query.price = { $lte: filters.maxPrice };
    if (filters.amenities) query.amenities = { $all: filters.amenities.map(a => new RegExp(a, 'i')) };

    const listings = await Listing.find(query).limit(10).populate('owner', 'name');

    // Conversation logic
    let reply = "";
    if (listings.length === 0) {
      reply = "I've analyzed the current availability, but I couldn't find a perfect match for that exact profile. Try adjusting the budget or location!";
    } else {
      reply = `I've analyzed the listings and found ${listings.length} matches. I've highlighted the best option near ${filters.location || 'your preferred area'} that fits your criteria.`;
    }

    // Identify Best Match (simplistic: lowest price or highest rating)
    const bestMatch = listings.length > 0 
      ? listings.sort((a,b) => a.price - b.price)[0] 
      : null;

    res.json({
      reply,
      filters,
      listings,
      bestMatch
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
