require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Listing = require('./models/Listing');
const Report = require('./models/Report');

const seed = async () => {
  await connectDB();
  await User.deleteMany();
  await Listing.deleteMany();
  await Report.deleteMany();

  // Create users
  const landlord = await User.create({
    name: 'Nebula Host',
    email: 'host@ethereal.com',
    password: 'password123',
    role: 'landlord',
  });

  const student = await User.create({
    name: 'Alex Nova',
    email: 'student@ethereal.com',
    password: 'password123',
    role: 'student',
  });

  const admin = await User.create({
    name: 'Sudo Admin',
    email: 'admin@temphome.com',
    password: 'password123',
    role: 'admin',
  });

  // Sample listings
  const listings = [
    {
      title: 'Ethereal Heights',
      description: 'A sun-drenched sanctuary with floor-to-ceiling windows and smart climate control. Designed for high-performance students who demand the best.',
      price: 1200,
      priceUnit: 'month',
      type: 'suite',
      location: 'Downtown Campus District',
      address: '42 Nebula Boulevard, Campus District',
      lat: -1.2921,
      lng: 36.8219,
      distanceToCampus: '5 min walk',
      amenities: ['En-suite Bathroom', 'Smart TV', 'High-Speed WiFi', 'Study Desk', 'Air Conditioning', 'Gym Access'],
      images: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80'],
      owner: landlord._id,
      featured: true,
      availability: 'available',
      rating: 4.9,
      reviewCount: 128,
      communityDesc: 'A community of driven students, artists, and innovators.',
    },
    {
      title: 'The Nebula Suites',
      description: 'Self-contained units featuring modern industrial aesthetics and private balconies with panoramic city views. Urban living redefined.',
      price: 950,
      priceUnit: 'month',
      type: 'studio',
      location: 'Arts Quarter',
      address: '17 Prism Lane, Arts Quarter',
      lat: -1.2900,
      lng: 36.8250,
      distanceToCampus: '8 min walk',
      amenities: ['Private Balcony', 'WiFi', 'Kitchen', 'Study Lounge', 'Rooftop Access'],
      images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80'],
      owner: landlord._id,
      featured: true,
      availability: 'limited',
      rating: 4.7,
      reviewCount: 89,
      communityDesc: 'Artist-forward community with monthly creative workshops.',
    },
    {
      title: 'Prism Commons',
      description: 'A vibrant shared residence with common study halls, state-of-the-art gym, and community events that make university life extraordinary.',
      price: 680,
      priceUnit: 'month',
      type: 'shared',
      location: 'University West',
      address: '88 Scholar Street, University West',
      lat: -1.2940,
      lng: 36.8180,
      distanceToCampus: '3 min walk',
      amenities: ['Shared Lounge', 'Gym', 'Swimming Pool', 'WiFi', 'Laundry', 'Study Rooms'],
      images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80'],
      owner: landlord._id,
      featured: true,
      availability: 'available',
      rating: 4.5,
      reviewCount: 214,
      communityDesc: 'The largest student community on campus with 500+ residents.',
    },
    {
      title: 'The Ethereal Atrium',
      description: 'Premium ensuite rooms within a heritage building. Original architectural details blended with modern student comforts.',
      price: 1450,
      priceUnit: 'month',
      type: 'ensuite',
      location: 'Heritage Quarter',
      address: '1 Atrium Court, Heritage Quarter',
      lat: -1.2880,
      lng: 36.8300,
      distanceToCampus: '12 min walk',
      amenities: ['En-suite Bathroom', 'Concierge', 'Cleaning Service', 'High-Speed WiFi', 'Parking'],
      images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80'],
      owner: landlord._id,
      featured: false,
      availability: 'limited',
      rating: 5.0,
      reviewCount: 42,
      communityDesc: 'Exclusive community for postgraduate and international students.',
    },
    {
      title: 'Zenith Commons',
      description: 'Highly social environment with common study halls and state-of-the-art gym access. Perfect for students who thrive in community.',
      price: 750,
      priceUnit: 'month',
      type: 'shared',
      location: 'East Campus',
      address: '55 Zenith Avenue, East Campus',
      lat: -1.2960,
      lng: 36.8230,
      distanceToCampus: '2 min walk',
      amenities: ['Gym', 'Study Hall', 'Events Space', 'Rooftop Terrace', 'WiFi', 'Bike Storage'],
      images: ['https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80'],
      owner: landlord._id,
      featured: false,
      availability: 'available',
      rating: 4.6,
      reviewCount: 176,
      communityDesc: 'Monthly social events and a thriving student newspaper HQ.',
    },
    {
      title: 'The Celestial Suite',
      description: 'The pinnacle of student luxury. Private suite with concierge service and weekly cleaning. Exclusively for those who accept nothing less.',
      price: 2100,
      priceUnit: 'month',
      type: 'suite',
      location: 'Skyline Tower',
      address: 'Penthouse, 1 Skyline Rise',
      lat: -1.2910,
      lng: 36.8270,
      distanceToCampus: '15 min walk',
      amenities: ['Concierge', 'Weekly Cleaning', 'Private Chef (Weekends)', 'Gym', 'Spa Access', 'Parking', 'WiFi'],
      images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80'],
      owner: landlord._id,
      featured: false,
      availability: 'limited',
      rating: 5.0,
      reviewCount: 18,
      communityDesc: 'Ultra-exclusive — fewer than 12 suites available campus-wide.',
    },
  ];

  const created = await Listing.insertMany(listings);

  // Add some to student's saved list
  student.savedListings = [created[0]._id, created[1]._id, created[2]._id, created[3]._id];
  await student.save();

  console.log('✅ Database seeded!');
  console.log('👤 Admin:    admin@temphome.com / password123');
  console.log('👤 Landlord: host@ethereal.com / password123');
  console.log('👤 Student:  student@ethereal.com / password123');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
