const router = require('express').Router();
const companyService = require('../services/company-service');

/**
 * POST /api/companies
 * Register a new company.
 */
router.post('/', (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }
    const company = companyService.create(name.trim());
    res.status(201).json(company);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
