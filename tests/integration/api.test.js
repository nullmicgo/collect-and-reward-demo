const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { setupTestDb } = require('../helpers');

describe('API Integration Tests', () => {
  let cleanup;
  let app;

  before(() => {
    const ctx = setupTestDb();
    cleanup = ctx.cleanup;
    // Clear require cache for app to pick up test db
    delete require.cache[require.resolve('../../src/app')];
    app = require('../../src/app');
  });

  after(() => cleanup());

  describe('Happy Path: Full Journey', () => {
    let companyId;
    let eventId;
    const boothIds = [];
    let customerCode;

    it('POST /api/companies — creates a company', async () => {
      const res = await request(app).post('/api/companies').send({ name: 'FunCo' });
      assert.equal(res.status, 201);
      assert.equal(res.body.name, 'FunCo');
      assert.ok(res.body.id);
      companyId = res.body.id;
    });

    it('POST /api/companies/:id/events — creates an event', async () => {
      const res = await request(app)
        .post(`/api/companies/${companyId}/events`)
        .send({ title: 'Summer Fest' });
      assert.equal(res.status, 201);
      assert.equal(res.body.title, 'Summer Fest');
      eventId = res.body.id;
    });

    it('POST /api/events/:id/booths — adds 4 booths', async () => {
      for (const name of ['Ring Toss', 'Dunk Tank', 'Face Paint', 'Bean Bag']) {
        const res = await request(app)
          .post(`/api/events/${eventId}/booths`)
          .send({ name });
        assert.equal(res.status, 201);
        boothIds.push(res.body.id);
      }
      assert.equal(boothIds.length, 4);
    });

    it('POST /api/events/:id/join — customer joins', async () => {
      const res = await request(app).post(`/api/events/${eventId}/join`).send({});
      assert.equal(res.status, 201);
      assert.equal(res.body.customer_code.length, 6);
      customerCode = res.body.customer_code;
    });

    it('POST /api/events/:id/stamps — awards 4 stamps', async () => {
      for (const boothId of boothIds) {
        const res = await request(app)
          .post(`/api/events/${eventId}/stamps`)
          .send({ customer_code: customerCode, booth_id: boothId });
        assert.equal(res.status, 201);
      }
    });

    it('GET /api/events/:id/customers/:code — shows 4 stamps', async () => {
      const res = await request(app).get(`/api/events/${eventId}/customers/${customerCode}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.stamp_count, 4);
      assert.equal(res.body.stamps_needed, 0);
      assert.equal(res.body.redeemed, false);
      assert.equal(res.body.booths_visited.length, 4);
    });

    it('POST /api/events/:id/redeem — redeems reward', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/redeem`)
        .send({ customer_code: customerCode });
      assert.equal(res.status, 201);
      assert.ok(res.body.redeemed_at);
    });

    it('GET status after redeem shows redeemed=true', async () => {
      const res = await request(app).get(`/api/events/${eventId}/customers/${customerCode}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.redeemed, true);
      assert.ok(res.body.redeemed_at);
    });
  });

  describe('Edge Cases', () => {
    it('400 — create company without name', async () => {
      const res = await request(app).post('/api/companies').send({});
      assert.equal(res.status, 400);
      assert.equal(res.body.error, 'name is required');
    });

    it('404 — create event for non-existent company', async () => {
      const res = await request(app)
        .post('/api/companies/99999/events')
        .send({ title: 'Nope' });
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'company not found');
    });

    it('404 — add booth to non-existent event', async () => {
      const res = await request(app)
        .post('/api/events/99999/booths')
        .send({ name: 'Nope' });
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'event not found');
    });

    it('404 — join non-existent event', async () => {
      const res = await request(app).post('/api/events/99999/join').send({});
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'event not found');
    });

    it('404 — get status for unknown customer', async () => {
      // Create a real event first
      const c = await request(app).post('/api/companies').send({ name: 'EdgeCo' });
      const e = await request(app)
        .post(`/api/companies/${c.body.id}/events`)
        .send({ title: 'Edge' });
      const res = await request(app).get(`/api/events/${e.body.id}/customers/ZZZZZZ`);
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'customer not found');
    });

    it('409 — duplicate stamp at same booth', async () => {
      const c = await request(app).post('/api/companies').send({ name: 'DupCo' });
      const e = await request(app)
        .post(`/api/companies/${c.body.id}/events`)
        .send({ title: 'Dup' });
      const b = await request(app)
        .post(`/api/events/${e.body.id}/booths`)
        .send({ name: 'Booth' });
      const j = await request(app).post(`/api/events/${e.body.id}/join`).send({});

      await request(app)
        .post(`/api/events/${e.body.id}/stamps`)
        .send({ customer_code: j.body.customer_code, booth_id: b.body.id });

      const res = await request(app)
        .post(`/api/events/${e.body.id}/stamps`)
        .send({ customer_code: j.body.customer_code, booth_id: b.body.id });
      assert.equal(res.status, 409);
      assert.equal(res.body.error, 'stamp already awarded at this booth');
    });

    it('409 — redeem with insufficient stamps', async () => {
      const c = await request(app).post('/api/companies').send({ name: 'InsCo' });
      const e = await request(app)
        .post(`/api/companies/${c.body.id}/events`)
        .send({ title: 'Ins' });
      const j = await request(app).post(`/api/events/${e.body.id}/join`).send({});

      const res = await request(app)
        .post(`/api/events/${e.body.id}/redeem`)
        .send({ customer_code: j.body.customer_code });
      assert.equal(res.status, 409);
      assert.equal(res.body.error, '4 more stamps needed');
    });

    it('409 — double redemption', async () => {
      const c = await request(app).post('/api/companies').send({ name: 'DoubleRCo' });
      const e = await request(app)
        .post(`/api/companies/${c.body.id}/events`)
        .send({ title: 'DoubleR' });

      const boothIds = [];
      for (const name of ['A', 'B', 'C', 'D']) {
        const b = await request(app)
          .post(`/api/events/${e.body.id}/booths`)
          .send({ name });
        boothIds.push(b.body.id);
      }

      const j = await request(app).post(`/api/events/${e.body.id}/join`).send({});
      for (const bid of boothIds) {
        await request(app)
          .post(`/api/events/${e.body.id}/stamps`)
          .send({ customer_code: j.body.customer_code, booth_id: bid });
      }

      await request(app)
        .post(`/api/events/${e.body.id}/redeem`)
        .send({ customer_code: j.body.customer_code });

      const res = await request(app)
        .post(`/api/events/${e.body.id}/redeem`)
        .send({ customer_code: j.body.customer_code });
      assert.equal(res.status, 409);
      assert.equal(res.body.error, 'reward already redeemed');
    });

    it('409 — booth from different event', async () => {
      const c = await request(app).post('/api/companies').send({ name: 'CrossCo' });
      const e1 = await request(app)
        .post(`/api/companies/${c.body.id}/events`)
        .send({ title: 'Event1' });
      const e2 = await request(app)
        .post(`/api/companies/${c.body.id}/events`)
        .send({ title: 'Event2' });

      const b = await request(app)
        .post(`/api/events/${e2.body.id}/booths`)
        .send({ name: 'Wrong Booth' });
      const j = await request(app).post(`/api/events/${e1.body.id}/join`).send({});

      const res = await request(app)
        .post(`/api/events/${e1.body.id}/stamps`)
        .send({ customer_code: j.body.customer_code, booth_id: b.body.id });
      assert.equal(res.status, 409);
      assert.equal(res.body.error, 'booth does not belong to this event');
    });
  });
});
