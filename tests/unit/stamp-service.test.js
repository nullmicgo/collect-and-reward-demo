const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setupTestDb } = require('../helpers');

describe('stamp-service', () => {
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

  it('awards a stamp', () => {
    const c = companyService.create('StampCo');
    const e = eventService.create(c.id, 'Stamp Event');
    const b = boothService.create(e.id, 'Ring Toss');
    const visit = customerService.join(e.id);

    const stamp = stampService.awardStamp(visit.id, b.id);
    assert.equal(stamp.customer_visit_id, visit.id);
    assert.equal(stamp.booth_id, b.id);
    assert.equal(stamp.booth_name, 'Ring Toss');
    assert.ok(stamp.id > 0);
  });

  it('rejects duplicate stamp at same booth', () => {
    const c = companyService.create('DupStampCo');
    const e = eventService.create(c.id, 'Dup Stamp Event');
    const b = boothService.create(e.id, 'Dunk Tank');
    const visit = customerService.join(e.id);

    stampService.awardStamp(visit.id, b.id);
    assert.throws(
      () => stampService.awardStamp(visit.id, b.id),
      (err) => {
        assert.equal(err.statusCode, 409);
        assert.equal(err.message, 'stamp already awarded at this booth');
        return true;
      },
    );
  });

  it('allows stamps at different booths', () => {
    const c = companyService.create('MultiBooth');
    const e = eventService.create(c.id, 'Multi Event');
    const b1 = boothService.create(e.id, 'B1');
    const b2 = boothService.create(e.id, 'B2');
    const visit = customerService.join(e.id);

    const s1 = stampService.awardStamp(visit.id, b1.id);
    const s2 = stampService.awardStamp(visit.id, b2.id);
    assert.notEqual(s1.id, s2.id);
  });
});
