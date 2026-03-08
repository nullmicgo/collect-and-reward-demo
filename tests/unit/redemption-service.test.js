const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setupTestDb } = require('../helpers');

describe('redemption-service', () => {
  let cleanup;
  let companyService;
  let eventService;
  let boothService;
  let customerService;
  let stampService;
  let redemptionService;

  before(() => {
    const ctx = setupTestDb();
    cleanup = ctx.cleanup;
    companyService = require('../../src/services/company-service');
    eventService = require('../../src/services/event-service');
    boothService = require('../../src/services/booth-service');
    customerService = require('../../src/services/customer-service');
    stampService = require('../../src/services/stamp-service');
    redemptionService = require('../../src/services/redemption-service');
  });

  after(() => cleanup());

  function createFullSetup() {
    const c = companyService.create('RedeemCo' + Date.now());
    const e = eventService.create(c.id, 'Redeem Event');
    const booths = [];
    for (const name of ['B1', 'B2', 'B3', 'B4']) {
      booths.push(boothService.create(e.id, name));
    }
    const visit = customerService.join(e.id);
    return { company: c, event: e, booths, visit };
  }

  it('redeems with 4 stamps', () => {
    const { booths, visit } = createFullSetup();
    for (const b of booths) {
      stampService.awardStamp(visit.id, b.id);
    }
    const result = redemptionService.redeem(visit.id, visit.customer_code);
    assert.equal(result.customer_visit_id, visit.id);
    assert.equal(result.customer_code, visit.customer_code);
    assert.ok(result.redeemed_at);
  });

  it('rejects redemption with insufficient stamps', () => {
    const { booths, visit } = createFullSetup();
    stampService.awardStamp(visit.id, booths[0].id);
    stampService.awardStamp(visit.id, booths[1].id);

    assert.throws(
      () => redemptionService.redeem(visit.id, visit.customer_code),
      (err) => {
        assert.equal(err.statusCode, 409);
        assert.equal(err.message, '2 more stamps needed');
        return true;
      },
    );
  });

  it('rejects duplicate redemption', () => {
    const { booths, visit } = createFullSetup();
    for (const b of booths) {
      stampService.awardStamp(visit.id, b.id);
    }
    redemptionService.redeem(visit.id, visit.customer_code);

    assert.throws(
      () => redemptionService.redeem(visit.id, visit.customer_code),
      (err) => {
        assert.equal(err.statusCode, 409);
        assert.equal(err.message, 'reward already redeemed');
        return true;
      },
    );
  });

  it('rejects redemption with 0 stamps', () => {
    const { visit } = createFullSetup();
    assert.throws(
      () => redemptionService.redeem(visit.id, visit.customer_code),
      (err) => {
        assert.equal(err.statusCode, 409);
        assert.equal(err.message, '4 more stamps needed');
        return true;
      },
    );
  });
});
