const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setupTestDb } = require('../helpers');

describe('event-service', () => {
  let cleanup;
  let companyService;
  let eventService;

  before(() => {
    const ctx = setupTestDb();
    cleanup = ctx.cleanup;
    companyService = require('../../src/services/company-service');
    eventService = require('../../src/services/event-service');
  });

  after(() => cleanup());

  it('creates an event under a company', () => {
    const c = companyService.create('EvCo');
    const e = eventService.create(c.id, 'My Event');
    assert.equal(e.title, 'My Event');
    assert.equal(e.company_id, c.id);
    assert.ok(e.id > 0);
  });

  it('lists events by company', () => {
    const c = companyService.create('ListCo');
    eventService.create(c.id, 'E1');
    eventService.create(c.id, 'E2');
    const list = eventService.listByCompany(c.id);
    assert.equal(list.length, 2);
  });

  it('findById returns event', () => {
    const c = companyService.create('FindCo');
    const e = eventService.create(c.id, 'Find Me');
    const found = eventService.findById(e.id);
    assert.equal(found.title, 'Find Me');
  });

  it('findById returns undefined for unknown ID', () => {
    const found = eventService.findById(99999);
    assert.equal(found, undefined);
  });

  it('company isolation — different company sees no events', () => {
    const c1 = companyService.create('Iso1');
    const c2 = companyService.create('Iso2');
    eventService.create(c1.id, 'Private');
    const list = eventService.listByCompany(c2.id);
    assert.equal(list.length, 0);
  });
});
