import crypto from 'crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';

describe('Phase 03 — Charger Listing CRUD API', () => {
  const createdUserIds: string[] = [];
  const createdChargerIds: string[] = [];
  const suffix = crypto.randomUUID().slice(0, 8);
  const password = 'ChargeUser123';

  let nonHostToken = '';
  let hostAToken = '';
  let hostBToken = '';
  let availableChargerId = '';
  let unavailableChargerId = '';

  const validChargerPayload = {
    title: 'Home Type 2 AC Wallbox — Indiranagar',
    description:
      'Dedicated covered parking bay with 7.4 kW Type 2 AC wallbox charger.',
    address: '12, 100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560038',
    latitude: 12.9784,
    longitude: 77.6408,
    connectorType: 'TYPE_2_AC',
    chargerPowerKw: 7.4,
    pricingType: 'PER_KWH',
    price: 18.5,
    isAvailable: true,
  };

  beforeAll(async () => {
    const regNonHost = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Regular Customer',
        email: `p3.customer.${suffix}@example.com`,
        password,
      });
    nonHostToken = regNonHost.body.data.accessToken;
    createdUserIds.push(regNonHost.body.data.user.id);

    const regHostA = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Host Alpha',
        email: `p3.hosta.${suffix}@example.com`,
        password,
      });
    hostAToken = regHostA.body.data.accessToken;
    createdUserIds.push(regHostA.body.data.user.id);

    await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${hostAToken}`)
      .send({
        fullName: 'Host Alpha',
        phone: '9876543210',
        addressLine: '12, 100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        acceptedTerms: true,
      });

    const regHostB = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Host Beta',
        email: `p3.hostb.${suffix}@example.com`,
        password,
      });
    hostBToken = regHostB.body.data.accessToken;
    createdUserIds.push(regHostB.body.data.user.id);

    await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${hostBToken}`)
      .send({
        fullName: 'Host Beta',
        phone: '9876543211',
        addressLine: '24 MG Road',
        city: 'Pune',
        state: 'Maharashtra',
        pinCode: '411001',
        acceptedTerms: true,
      });
  });

  afterAll(async () => {
    if (createdChargerIds.length > 0) {
      await prisma.charger.deleteMany({
        where: { id: { in: createdChargerIds } },
      });
    }
    if (createdUserIds.length > 0) {
      await prisma.hostProfile.deleteMany({
        where: { userId: { in: createdUserIds } },
      });
      await prisma.refreshToken.deleteMany({
        where: { userId: { in: createdUserIds } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    await prisma.$disconnect();
  });

  it('rejects unauthenticated access to protected charger endpoints', async () => {
    const fakeId = crypto.randomUUID();
    const r1 = await request(app).post('/api/chargers').send(validChargerPayload);
    const r2 = await request(app).get('/api/host/chargers');
    const r3 = await request(app)
      .patch(`/api/chargers/${fakeId}`)
      .send({ price: 20 });
    const r4 = await request(app).delete(`/api/chargers/${fakeId}`);

    expect(r1.status).toBe(401);
    expect(r2.status).toBe(401);
    expect(r3.status).toBe(401);
    expect(r4.status).toBe(401);
  });

  it('rejects charger creation and listing by non-onboarded users', async () => {
    const r1 = await request(app)
      .post('/api/chargers')
      .set('Authorization', `Bearer ${nonHostToken}`)
      .send(validChargerPayload);
    expect(r1.status).toBe(403);
    expect(r1.body.error.code).toBe('HOST_ONBOARDING_REQUIRED');

    const r2 = await request(app)
      .get('/api/host/chargers')
      .set('Authorization', `Bearer ${nonHostToken}`);
    expect(r2.status).toBe(403);
    expect(r2.body.error.code).toBe('HOST_ONBOARDING_REQUIRED');
  });

  it('rejects invalid charger payload values via Zod', async () => {
    const res = await request(app)
      .post('/api/chargers')
      .set('Authorization', `Bearer ${hostAToken}`)
      .send({
        ...validChargerPayload,
        price: -10,
        chargerPowerKw: 0,
        connectorType: 'INVALID_PLUG',
        pricingType: 'FREE',
        pinCode: '000111',
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('creates available and unavailable chargers for onboarded host A', async () => {
    const createAvailable = await request(app)
      .post('/api/chargers')
      .set('Authorization', `Bearer ${hostAToken}`)
      .send(validChargerPayload);

    expect(createAvailable.status).toBe(201);
    expect(createAvailable.body.data.charger).toMatchObject({
      title: validChargerPayload.title,
      connectorType: 'TYPE_2_AC',
      pricingType: 'PER_KWH',
      price: 18.5,
      chargerPowerKw: 7.4,
      isAvailable: true,
    });
    availableChargerId = createAvailable.body.data.charger.id;
    createdChargerIds.push(availableChargerId);

    const createUnavailable = await request(app)
      .post('/api/chargers')
      .set('Authorization', `Bearer ${hostAToken}`)
      .send({
        ...validChargerPayload,
        title: 'Private 15A Socket — Maintenance',
        connectorType: 'SOCKET_15A',
        chargerPowerKw: 3.3,
        pricingType: 'PER_HOUR',
        price: 60,
        isAvailable: false,
      });

    expect(createUnavailable.status).toBe(201);
    unavailableChargerId = createUnavailable.body.data.charger.id;
    createdChargerIds.push(unavailableChargerId);
  });

  it('lists only available chargers on public GET /api/chargers and returns honest details', async () => {
    const listRes = await request(app).get('/api/chargers');
    expect(listRes.status).toBe(200);

    const ids = (listRes.body.data.chargers as { id: string }[]).map(
      (c) => c.id
    );
    expect(ids).toContain(availableChargerId);
    expect(ids).not.toContain(unavailableChargerId);

    // VS-H03: Public charger list must never expose exact street address or exact coordinates
    const listedCharger = (
      listRes.body.data.chargers as Record<string, unknown>[]
    ).find((c) => c.id === availableChargerId);
    expect(listedCharger).toBeDefined();
    expect(listedCharger).not.toHaveProperty('address');
    expect(listedCharger).not.toHaveProperty('latitude');
    expect(listedCharger).not.toHaveProperty('longitude');
    expect(listedCharger?.city).toBe('Bengaluru');
    expect(listedCharger?.state).toBe('Karnataka');
    expect(listedCharger?.pinCode).toBe('560038');
    expect(listedCharger?.locality).toBe('Indiranagar');
    expect(listedCharger?.locationPrecision).toBe('APPROXIMATE');
    expect(listedCharger?.approximateLatitude).not.toBe(
      validChargerPayload.latitude
    );
    expect(listedCharger?.approximateLongitude).not.toBe(
      validChargerPayload.longitude
    );

    // VS-H03: Street-number search must not allow exact house-number enumeration
    const streetProbeRes = await request(app)
      .get('/api/chargers')
      .query({ search: '12, 100 Feet Road' });
    expect(streetProbeRes.status).toBe(200);
    const probedIds = (
      streetProbeRes.body.data.chargers as { id: string }[]
    ).map((c) => c.id);
    expect(probedIds).not.toContain(availableChargerId);

    const detailAvail = await request(app).get(
      `/api/chargers/${availableChargerId}`
    );
    expect(detailAvail.status).toBe(200);
    expect(detailAvail.body.data.charger.isAvailable).toBe(true);
    expect(detailAvail.body.data.charger).not.toHaveProperty('address');
    expect(detailAvail.body.data.charger).not.toHaveProperty('latitude');
    expect(detailAvail.body.data.charger).not.toHaveProperty('longitude');

    // Authorized host owner viewing their own charger sees exact fields via /api/chargers/:id and /api/host/chargers
    const hostDetailAvail = await request(app)
      .get(`/api/chargers/${availableChargerId}`)
      .set('Authorization', `Bearer ${hostAToken}`);
    expect(hostDetailAvail.status).toBe(200);
    expect(hostDetailAvail.body.data.charger.address).toBe(
      validChargerPayload.address
    );
    expect(hostDetailAvail.body.data.charger.locationPrecision).toBe('EXACT');

    const detailUnavail = await request(app).get(
      `/api/chargers/${unavailableChargerId}`
    );
    expect(detailUnavail.status).toBe(200);
    expect(detailUnavail.body.data.charger.isAvailable).toBe(false);

    const invalidIdRes = await request(app).get('/api/chargers/not-a-uuid');
    expect(invalidIdRes.status).toBe(400);

    const missingIdRes = await request(app).get(
      `/api/chargers/${crypto.randomUUID()}`
    );
    expect(missingIdRes.status).toBe(404);
  });

  it('isolates host chargers and blocks update/delete by other hosts', async () => {
    const hostAList = await request(app)
      .get('/api/host/chargers')
      .set('Authorization', `Bearer ${hostAToken}`);
    expect(hostAList.status).toBe(200);
    expect(hostAList.body.data.chargers).toHaveLength(2);

    const hostBList = await request(app)
      .get('/api/host/chargers')
      .set('Authorization', `Bearer ${hostBToken}`);
    expect(hostBList.status).toBe(200);
    expect(hostBList.body.data.chargers).toEqual([]);

    const unauthPatch = await request(app)
      .patch(`/api/chargers/${availableChargerId}`)
      .set('Authorization', `Bearer ${hostBToken}`)
      .send({ price: 99 });
    expect(unauthPatch.status).toBe(403);
    expect(unauthPatch.body.error.code).toBe('FORBIDDEN');

    const unauthDelete = await request(app)
      .delete(`/api/chargers/${availableChargerId}`)
      .set('Authorization', `Bearer ${hostBToken}`);
    expect(unauthDelete.status).toBe(403);
    expect(unauthDelete.body.error.code).toBe('FORBIDDEN');
  });

  it('updates and deletes own charger successfully', async () => {
    const patchRes = await request(app)
      .patch(`/api/chargers/${availableChargerId}`)
      .set('Authorization', `Bearer ${hostAToken}`)
      .send({
        price: 22,
        connectorType: 'CCS2_DC',
        chargerPowerKw: 30,
        isAvailable: false,
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.charger).toMatchObject({
      id: availableChargerId,
      price: 22,
      connectorType: 'CCS2_DC',
      chargerPowerKw: 30,
      isAvailable: false,
    });

    const delRes = await request(app)
      .delete(`/api/chargers/${unavailableChargerId}`)
      .set('Authorization', `Bearer ${hostAToken}`);
    expect(delRes.status).toBe(200);

    const afterDel = await request(app).get(
      `/api/chargers/${unavailableChargerId}`
    );
    expect(afterDel.status).toBe(404);
  });
});
