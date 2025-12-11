// src/routes/index.js
const express = require('express');
const shows = require('../controllers/showsController');
const bookings = require('../controllers/bookingsController');

const router = express.Router();

// Show routes (admin/user)
router.post('/shows', shows.createShow);    // create a show
router.get('/shows', shows.listShows);      // list shows
router.get('/shows/:id', shows.getShow);    // get single show

// Booking routes
router.post('/bookings', bookings.createBooking); // create booking

module.exports = router;
