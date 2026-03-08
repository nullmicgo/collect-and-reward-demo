const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setupTestDb } = require('../helpers');

describe('booth-service', () => {
  let cleanup;
  let companyService;
  let eventService;
  let boothService;

  before(() => {
    const ctx = setupTestDb();
    cleanup = ctx.cleanup;
    companyService = require('../../src/services/company-service');
    eventService = require('../../src/services/event-service');
    boothService = require('../../src/services/booth-service');
  });

  after(() => cleanup());

  it('creates a booth under an event', () => {
    const c = companyService.create('BoothCo');
    const e = eventService.create(c.id, 'Booth Event');
    const b = boothService.create(e.id, 'Ring Toss');
    assert.equal(b.name, 'Ring Toss');
    assert.equal(b.event_id, e.id);
    assert.ok(b.id > 0);
  });

  it('lists booths by event', () => {
    const c = companyService.create('ListBoothCo');
    const e = eventService.create(c.id, 'List Event');
    boothService.create(e.id, 'B1');
    boothService.create(e.id, 'B2');
    boothService.create(e.id, 'B3');
    const list = boothService.listByEvent(e.id);
    assert.equal(list.length, 3);
  });

  it('findById returns booth', () => {
    const c = companyService.create('FindBoothCo');
    const e = eventService.create(c.id, 'Find Event');
    const b = boothService.create(e.id, 'Found');
    const found = boothService.findById(b.id);
    assert.equal(found.name, 'Found');
  });

  it('findById returns undefined for unknown ID', () => {
    const found = boothService.findById(99999);
    assert.equal(found, undefined);
  });
});
