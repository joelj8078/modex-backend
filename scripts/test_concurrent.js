// scripts/test_concurrent.js
// Sends multiple concurrent booking requests to test for race conditions.
// Make sure server is running before executing this script.

const NUM_REQUESTS = 6; // number of concurrent attempts
const URL = 'http://localhost:4000/api/bookings';

async function sendBooking(i) {
  try {
    const body = {
      show_id: 1,
      user_name: `user${i}`,
      seats_requested: 2
    };
    const res = await fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.text(); // keep raw text to show error bodies too
    console.log(`Request ${i} -> status: ${res.status}, body: ${data}`);
  } catch (err) {
    console.log(`Request ${i} -> error:`, err.message || err);
  }
}

(async () => {
  const promises = [];
  for (let i = 0; i < NUM_REQUESTS; i++) {
    promises.push(sendBooking(i));
  }
  await Promise.all(promises);
  console.log('All done');
})();
