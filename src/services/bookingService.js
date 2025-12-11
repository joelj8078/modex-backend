// src/services/bookingService.js
const db = require('../db');

async function bookSeats({ show_id, user_name, seats_requested }) {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Acquire an advisory lock scoped to this show_id for the duration of the transaction.
    // This serializes booking attempts for the same show without locking unrelated rows.
    await client.query('SELECT pg_advisory_xact_lock($1)', [show_id]);

    // Fetch show and lock its row
    const showRes = await client.query(
      'SELECT seats_remaining, total_seats FROM shows WHERE id = $1 FOR UPDATE',
      [show_id]
    );

    if (showRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return { error: 'Show not found' };
    }

    const { seats_remaining, total_seats } = showRes.rows[0];

    if (seats_remaining < seats_requested) {
      await client.query('ROLLBACK');
      return { error: 'Not enough seats available' };
    }

    // Determine occupied seats and allocate the lowest available seat numbers
    const occ = await client.query('SELECT seat_number FROM booked_seats WHERE show_id = $1 ORDER BY seat_number', [show_id]);
    const occupied = new Set(occ.rows.map(r => r.seat_number));
    const chosen = [];
    for (let i = 1; i <= total_seats && chosen.length < seats_requested; i++) {
      if (!occupied.has(i)) chosen.push(i);
    }

    if (chosen.length < seats_requested) {
      await client.query('ROLLBACK');
      return { error: 'Failed to allocate seats' };
    }

    // Insert booking (CONFIRMED for simplicity)
    const insertBooking = `
      INSERT INTO bookings (show_id, user_name, seats_requested, seat_numbers, status)
      VALUES ($1,$2,$3,$4,'CONFIRMED') RETURNING *`;
    const bookingRes = await client.query(insertBooking, [show_id, user_name || null, seats_requested, chosen]);
    const booking = bookingRes.rows[0];

    // Insert booked seats
    const insertSeatText = 'INSERT INTO booked_seats (show_id, seat_number, booking_id) VALUES ($1,$2,$3)';
    for (const seat of chosen) {
      await client.query(insertSeatText, [show_id, seat, booking.id]);
    }

    // Update seats_remaining
    await client.query('UPDATE shows SET seats_remaining = seats_remaining - $1 WHERE id = $2', [seats_requested, show_id]);

    await client.query('COMMIT');
    return { booking };
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch (e) { /* ignore */ }
    console.error('bookSeats error', err);
    return { error: 'Server error' };
  } finally {
    client.release();
  }
}

module.exports = { bookSeats };
