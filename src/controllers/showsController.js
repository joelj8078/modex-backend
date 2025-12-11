// src/controllers/showsController.js
const db = require('../db');

async function createShow(req, res) {
  try {
    const { name, start_time, total_seats } = req.body;
    if (!name || !start_time || !total_seats) return res.status(400).json({ error: 'Missing fields' });

    const q = `INSERT INTO shows (name, start_time, total_seats, seats_remaining)
               VALUES ($1,$2,$3,$3) RETURNING *`;
    const { rows } = await db.query(q, [name, start_time, total_seats]);
    return res.json(rows[0]);
  } catch (err) {
    console.error('createShow', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

async function listShows(req, res) {
  try {
    const { rows } = await db.query('SELECT * FROM shows ORDER BY start_time');
    return res.json(rows);
  } catch (err) {
    console.error('listShows', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

async function getShow(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const { rows } = await db.query('SELECT * FROM shows WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Show not found' });
    return res.json(rows[0]);
  } catch (err) {
    console.error('getShow', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { createShow, listShows, getShow };
