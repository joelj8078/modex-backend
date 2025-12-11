// src/app.js
const express = require('express');
require('dotenv').config();
const bodyParser = require('body-parser');
const routes = require('./routes');

const app = express();

// middleware
app.use(bodyParser.json());

// mount API routes
app.use('/api', routes);

// health check
app.get('/', (req, res) => res.send('Modex Ticket Booking Backend - OK'));

module.exports = app;
