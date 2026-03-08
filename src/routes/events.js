const router = require('express').Router();
const eventService = require('../services/event-service');

/**
 * POST /api/companies/:companyId/events
 * Create a new event under a company.
 */
router.post('/:companyId/events', (req, res, next) => {
  try {
    const companyId = Number(req.params.companyId);
    if (!Number.isInteger(companyId) || companyId <= 0) {
      return res.status(400).json({ error: 'invalid companyId' });
    }

    // Check company exists
    const { getDb } = require('../db');
    const company = getDb().prepare('SELECT id FROM companies WHERE id = ?').get(companyId);
    if (!company) {
      return res.status(404).json({ error: 'company not found' });
    }

    const { title } = req.body;
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title is required' });
    }

    const event = eventService.create(companyId, title.trim());
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
