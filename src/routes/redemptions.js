const router = require('express').Router();
const redemptionService = require('../services/redemption-service');
const customerService = require('../services/customer-service');
const eventService = require('../services/event-service');

/**
 * POST /api/events/:eventId/redeem
 * Redeem a reward for a customer.
 */
router.post('/:eventId/redeem', (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: 'invalid eventId' });
    }

    const { customer_code } = req.body;
    if (!customer_code || typeof customer_code !== 'string' || !customer_code.trim()) {
      return res.status(400).json({ error: 'customer_code is required' });
    }

    // Verify event exists
    const event = eventService.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'event not found' });
    }

    // Find customer visit
    const visit = customerService.findByEventAndCode(eventId, customer_code.toUpperCase());
    if (!visit) {
      return res.status(404).json({ error: 'customer not found' });
    }

    const result = redemptionService.redeem(visit.id, visit.customer_code);
    res.status(201).json(result);
  } catch (err) {
    if (err.statusCode === 409) {
      return res.status(409).json({ error: err.message });
    }
    next(err);
  }
});

module.exports = router;
