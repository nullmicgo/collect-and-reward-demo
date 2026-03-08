const express = require('express');
const path = require('node:path');

const app = express();

app.use(express.json());

// --- API routes ---
app.use('/api/companies', require('./routes/companies'));
app.use('/api/companies', require('./routes/events'));
app.use('/api/events', require('./routes/booths'));
app.use('/api/events', require('./routes/customers'));
app.use('/api/events', require('./routes/stamps'));
app.use('/api/events', require('./routes/redemptions'));

// --- Static files ---
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- Error handler ---
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'internal server error' });
});

module.exports = app;
