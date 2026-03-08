const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setupTestDb } = require('../helpers');

describe('customer-service', () => {
  let cleanup;
  let companyService;
  let eventService;
  let boothService;
  let customerService;
  let stampService;

  before(() => {
    const ctx = setupTestDb();
    cleanup = ctx.cleanup;
    companyService = require('../../src/services/company-service');
    eventService = require('../../src/services/event-service');
    boothService = require('../../src/services/booth-service');
    customerService = require('../../src/services/customer-service');
    stampService = require('../../src/services/stamp-service');
  });

  after(() => cleanup());

  it('joins an event and receives a code', () => {
    const c = companyService.create('CustCo');
    const e = eventService.create(c.id, 'Cust Event');
    const visit = customerService.join(e.id);
    assert.equal(visit.event_id, e.id);
    assert.equal(visit.customer_code.length, 6);
    assert.ok(visit.id > 0);
  });

  it('findByEventAndCode returns visit', () => {
    const c = companyService.create('FindCustCo');
    const e = eventService.create(c.id, 'Find Event');
    const visit = customerService.join(e.id);
    const found = customerService.findByEventAndCode(e.id, visit.customer_code);
    assert.equal(found.id, visit.id);
  });

  it('findByEventAndCode returns undefined for unknown code', () => {
    const found = customerService.findByEventAndCode(99999, 'NONE00');
    assert.equal(found, undefined);
  });

  it('getStatus returns stamp count and booths visited', () => {
    const c = companyService.create('StatusCo');
    const e = eventService.create(c.id, 'Status Event');
    const b1 = boothService.create(e.id, 'B1');
    const b2 = boothService.create(e.id, 'B2');
    const visit = customerService.join(e.id);

    stampService.awardStamp(visit.id, b1.id);
    stampService.awardStamp(visit.id, b2.id);

    const status = customerService.getStatus(e.id, visit.customer_code);
    assert.equal(status.stamp_count, 2);
    assert.equal(status.stamps_needed, 2);
    assert.equal(status.redeemed, false);
    assert.equal(status.booths_visited.length, 2);
  });

  it('getStatus returns undefined for unknown customer', () => {
    const status = customerService.getStatus(99999, 'XXXXXX');
    assert.equal(status, undefined);
  });
});
