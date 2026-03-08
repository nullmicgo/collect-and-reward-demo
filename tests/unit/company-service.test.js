const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setupTestDb } = require('../helpers');

describe('company-service', () => {
  let cleanup;
  let companyService;

  before(() => {
    const ctx = setupTestDb();
    cleanup = ctx.cleanup;
    companyService = require('../../src/services/company-service');
  });

  after(() => cleanup());

  it('creates a company', () => {
    const c = companyService.create('TestCo');
    assert.equal(c.name, 'TestCo');
    assert.ok(c.id > 0);
    assert.ok(c.created_at);
  });

  it('creates multiple companies with unique IDs', () => {
    const c1 = companyService.create('A');
    const c2 = companyService.create('B');
    assert.notEqual(c1.id, c2.id);
  });
});
