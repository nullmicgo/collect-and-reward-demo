const router = require('express').Router();
const boothService = require('../services/booth-service');
const eventService = require('../services/event-service');

/**
 * POST /api/events/:eventId/booths
 * Add a booth to an event.
 */
router.post('/:eventId/booths', (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: 'invalid eventId' });
    }

    const event = eventService.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'event not found' });
    }

    const { name } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }

    const booth = boothService.create(eventId, name.trim());
    res.status(201).json(booth);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
