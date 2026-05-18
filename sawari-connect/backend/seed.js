/**
 * Database Seeder Script
 * Run: node seed.js
 * Creates sample data for development/testing
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Driver = require('./models/Driver');
const Review = require('./models/Review');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sawari-connect');
  console.log('MongoDB Connected for seeding...');
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Driver.deleteMany();
    await Review.deleteMany();

    console.log('Cleared existing data...');

    // Create admin user
    const admin = await User.create({
      name: 'Admin',
      phone: '9999999999',
      role: 'admin',
      isVerified: true
    });

    // Create sample passengers
    const passengers = await User.insertMany([
      { name: 'Rahul Kumar', phone: '9876543210', role: 'passenger', isVerified: true },
      { name: 'Priya Sharma', phone: '9876543211', role: 'passenger', isVerified: true },
      { name: 'Amit Singh', phone: '9876543212', role: 'passenger', isVerified: true },
      { name: 'Neha Gupta', phone: '9876543213', role: 'passenger', isVerified: true },
      { name: 'Farhan Ahmed', phone: '9876543214', role: 'passenger', isVerified: true }
    ]);

    console.log('Created passengers...');

    // Create sample drivers
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('driver123', salt);

    const drivers = await Driver.insertMany([
      {
        name: 'Adil Sumo Service',
        phone: '7006123456',
        password: hashedPassword,
        vehicleType: 'Sumo',
        vehicleNumber: 'JK01A-1234',
        route: { from: 'Lal Chowk', to: 'Hazratbal' },
        currentArea: 'Lal Chowk',
        isAvailable: true,
        isApproved: true,
        averageRating: 4.8,
        totalRatings: 45
      },
      {
        name: 'Bashir Auto Wala',
        phone: '7006123457',
        password: hashedPassword,
        vehicleType: 'Auto',
        vehicleNumber: 'JK02B-5678',
        route: { from: 'Bemina', to: 'Batmaloo' },
        currentArea: 'Bemina',
        isAvailable: true,
        isApproved: true,
        averageRating: 4.5,
        totalRatings: 32
      },
      {
        name: 'Zahoor Taxi Service',
        phone: '7006123458',
        password: hashedPassword,
        vehicleType: 'Taxi',
        vehicleNumber: 'JK03C-9012',
        route: { from: 'Srinagar Airport', to: 'Dal Gate' },
        currentArea: 'Airport Road',
        isAvailable: true,
        isApproved: true,
        averageRating: 4.9,
        totalRatings: 67
      },
      {
        name: 'Mushtaq Bus Service',
        phone: '7006123459',
        password: hashedPassword,
        vehicleType: 'Bus',
        vehicleNumber: 'JK04D-3456',
        route: { from: 'Soura', to: 'Parimpora' },
        currentArea: 'Soura',
        isAvailable: false,
        isApproved: true,
        averageRating: 4.2,
        totalRatings: 28
      },
      {
        name: 'Sajad Car Rentals',
        phone: '7006123460',
        password: hashedPassword,
        vehicleType: 'Car',
        vehicleNumber: 'JK05E-7890',
        route: { from: 'Rajbagh', to: 'Nishat' },
        currentArea: 'Rajbagh',
        isAvailable: true,
        isApproved: true,
        averageRating: 4.7,
        totalRatings: 53
      },
      {
        name: 'Fayaz Tempo Service',
        phone: '7006123461',
        password: hashedPassword,
        vehicleType: 'Tempo',
        vehicleNumber: 'JK06F-2345',
        route: { from: 'Nowgam', to: 'Hyderpora' },
        currentArea: 'Nowgam',
        isAvailable: true,
        isApproved: true,
        averageRating: 4.4,
        totalRatings: 19
      },
      {
        name: 'Imran Sumo Service',
        phone: '7006123462',
        password: hashedPassword,
        vehicleType: 'Sumo',
        vehicleNumber: 'JK07G-6789',
        route: { from: 'Ganderbal', to: 'Lal Chowk' },
        currentArea: 'Ganderbal',
        isAvailable: true,
        isApproved: true,
        averageRating: 4.6,
        totalRatings: 38
      },
      {
        name: 'Riyaz Auto Rickshaw',
        phone: '7006123463',
        password: hashedPassword,
        vehicleType: 'Auto',
        vehicleNumber: 'JK08H-0123',
        route: { from: 'Barbarshah', to: 'TRC' },
        currentArea: 'Barbarshah',
        isAvailable: true,
        isApproved: true,
        averageRating: 4.3,
        totalRatings: 22
      },
      {
        name: 'Pending Driver Test',
        phone: '7006123464',
        password: hashedPassword,
        vehicleType: 'Van',
        vehicleNumber: 'JK09I-4567',
        route: { from: 'Anantnag', to: 'Srinagar' },
        currentArea: 'Anantnag',
        isAvailable: true,
        isApproved: false,
        averageRating: 0,
        totalRatings: 0
      }
    ]);

    console.log('Created drivers...');

    // Create sample reviews
    const sampleReviews = [
      { driver: drivers[0]._id, passenger: passengers[0]._id, rating: 5, review: 'Excellent service! Very safe driving.' },
      { driver: drivers[0]._id, passenger: passengers[1]._id, rating: 5, review: 'Always on time. Highly recommended!' },
      { driver: drivers[0]._id, passenger: passengers[2]._id, rating: 4, review: 'Good behaviour, comfortable ride.' },
      { driver: drivers[1]._id, passenger: passengers[0]._id, rating: 4, review: 'Nice auto, fair pricing.' },
      { driver: drivers[1]._id, passenger: passengers[3]._id, rating: 5, review: 'Very helpful driver.' },
      { driver: drivers[2]._id, passenger: passengers[1]._id, rating: 5, review: 'Best taxi service from airport!' },
      { driver: drivers[2]._id, passenger: passengers[4]._id, rating: 5, review: 'Professional and punctual.' },
      { driver: drivers[4]._id, passenger: passengers[2]._id, rating: 5, review: 'Clean car, smooth ride.' },
      { driver: drivers[4]._id, passenger: passengers[3]._id, rating: 4, review: 'Good service overall.' }
    ];

    await Review.insertMany(sampleReviews);
    console.log('Created reviews...');

    console.log(`
    ========================================
    ✅ Database Seeded Successfully!
    ========================================
    Admin:      phone: 9999999999, password: admin123
    Drivers:    phone: 7006123456-63, password: driver123
    Passengers: phone: 9876543210-14 (use OTP login)
    ========================================
    `);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
