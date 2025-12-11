// src/controllers/bookingsController.js
const bookingService = require('../services/bookingService');

async function createBooking(req, res) {
  try {
    const { show_id, user_name, seats_requested } = req.body;
    if (!show_id || !seats_requested) return res.status(400).json({ error: 'Missing fields: show_id and seats_requested are required' });

    const result = await bookingService.bookSeats({ show_id, user_name, seats_requested });

    if (result.error) {
      // return 400 for known business errors, 500 for server errors
      if (result.error === 'Show not found' || result.error.includes('Not enough') || result.error.includes('Failed to allocate')) {
        return res.status(400).json({ error: result.error });
      }
      return res.status(500).json({ error: 'Server error' });
    }

    return res.status(201).json(result.booking);
  } catch (err) {
    console.error('createBooking controller error', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { createBooking };
