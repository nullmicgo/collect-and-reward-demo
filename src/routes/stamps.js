const router = require('express').Router();
const stampService = require('../services/stamp-service');
const boothService = require('../services/booth-service');
const customerService = require('../services/customer-service');
const eventService = require('../services/event-service');

/**
 * POST /api/events/:eventId/stamps
 * Award a stamp to a customer at a booth.
 */
router.post('/:eventId/stamps', (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: 'invalid eventId' });
    }

    const { customer_code, booth_id } = req.body;
    if (!customer_code || !booth_id) {
      return res.status(400).json({ error: 'customer_code and booth_id are required' });
    }

    const boothIdNum = Number(booth_id);
    if (!Number.isInteger(boothIdNum) || boothIdNum <= 0) {
      return res.status(400).json({ error: 'booth_id must be a positive integer' });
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

    // Find booth and verify it belongs to the same event
    const booth = boothService.findById(boothIdNum);
    if (!booth) {
      return res.status(404).json({ error: 'booth not found' });
    }
    if (booth.event_id !== eventId) {
      return res.status(409).json({ error: 'booth does not belong to this event' });
    }

    const stamp = stampService.awardStamp(visit.id, boothIdNum);
    res.status(201).json(stamp);
  } catch (err) {
    if (err.statusCode === 409) {
      return res.status(409).json({ error: err.message });
    }
    next(err);
  }
});

module.exports = router;
