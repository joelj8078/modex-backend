// src/jobs/bookingExpiryJob.js
const db = require('../db');

async function expirePendingBookings() {
  try {
    const res = await db.query(
      `UPDATE bookings
       SET status='FAILED', updated_at = now()
       WHERE status = 'PENDING' AND created_at <= now() - interval '2 minutes'
       RETURNING id, show_id, seats_requested`
    );

    if (res.rowCount > 0) {
      for (const row of res.rows) {
        // remove booked_seats tied to these bookings
        await db.query('DELETE FROM booked_seats WHERE booking_id = $1', [row.id]);
        // restore seats_remaining
        await db.query('UPDATE shows SET seats_remaining = seats_remaining + $1 WHERE id = $2', [row.seats_requested, row.show_id]);
      }
      console.log(`Expired ${res.rowCount} pending bookings`);
    }
  } catch (err) {
    console.error('expirePendingBookings err', err);
  }
}

module.exports = { expirePendingBookings };
