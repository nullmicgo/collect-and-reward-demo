const router = require('express').Router();
const customerService = require('../services/customer-service');
const eventService = require('../services/event-service');

/**
 * POST /api/events/:eventId/join
 * Register a customer for an event.
 */
router.post('/:eventId/join', (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: 'invalid eventId' });
    }

    const event = eventService.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'event not found' });
    }

    const visit = customerService.join(eventId);
    res.status(201).json(visit);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/events/:eventId/customers/:code
 * Get customer status.
 */
router.get('/:eventId/customers/:code', (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: 'invalid eventId' });
    }

    const code = req.params.code;
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'invalid customer code' });
    }

    const status = customerService.getStatus(eventId, code.toUpperCase());
    if (!status) {
      return res.status(404).json({ error: 'customer not found' });
    }

    res.status(200).json(status);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
