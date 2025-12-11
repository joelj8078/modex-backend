// src/server.js
const app = require('./app');
const cron = require('node-cron');
const { expirePendingBookings } = require('./jobs/bookingExpiryJob');

const port = process.env.PORT || 4000;

app.listen(port, () => console.log(`Server listening on ${port}`));

// optional: booking expiry job (runs every 30 seconds)
if (process.env.ENABLE_EXPIRY_JOB !== 'false') {
  cron.schedule('*/30 * * * * *', () => {
    expirePendingBookings().catch(err => console.error('expiry job error', err));
  });
}
