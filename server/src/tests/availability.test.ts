import crypto from 'crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';

describe('Phase 05 — Charger Availability Management API', () => {
  const createdUserIds: string[] = [];
  const suffix = crypto.randomUUID().slice(0, 8);
  const password = 'ChargeUser123';

  let ownerToken = '';
  let otherHostToken = '';
  let chargerId = '';

  beforeAll(async () => {
    const regOwner = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Availability Owner',
        email: `p5.owner.${suffix}@example.com`,
        password,
      });
    ownerToken = regOwner.body.data.accessToken;
    createdUserIds.push(regOwner.body.data.user.id);

    await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        fullName: 'Availability Owner',
        phone: '9876543220',
        addressLine: '100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        acceptedTerms: true,
      });

    const createRes = await request(app)
      .post('/api/chargers')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: `Schedule Charger ${suffix}`,
        description: 'Dedicated residential Type 2 AC wallbox.',
        address: '12 Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        connectorType: 'TYPE_2_AC',
        chargerPowerKw: 7.4,
        pricingType: 'PER_KWH',
        price: 18,
        isAvailable: true,
      });
    chargerId = createRes.body.data.charger.id;

    const regOther = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Other Host',
        email: `p5.other.${suffix}@example.com`,
        password,
      });
    otherHostToken = regOther.body.data.accessToken;
    createdUserIds.push(regOther.body.data.user.id);

    await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${otherHostToken}`)
      .send({
        fullName: 'Other Host',
        phone: '9876543221',
        addressLine: '20 MG Road',
        city: 'Pune',
        state: 'Maharashtra',
        pinCode: '411001',
        acceptedTerms: true,
      });
  });

  afterAll(async () => {
    if (chargerId) {
      await prisma.charger.deleteMany({ where: { id: chargerId } });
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

  it('rejects unauthenticated requests to modify availability', async () => {
    const fakeExId = crypto.randomUUID();
    const r1 = await request(app)
      .put(`/api/chargers/${chargerId}/availability`)
      .send({ weeklySchedule: [] });
    const r2 = await request(app)
      .post(`/api/chargers/${chargerId}/availability/exceptions`)
      .send({ date: '2026-12-25', isAvailable: false });
    const r3 = await request(app).delete(
      `/api/chargers/${chargerId}/availability/exceptions/${fakeExId}`
    );

    expect(r1.status).toBe(401);
    expect(r2.status).toBe(401);
    expect(r3.status).toBe(401);
  });

  it('rejects non-owner attempts to update availability or manage exceptions', async () => {
    const r1 = await request(app)
      .put(`/api/chargers/${chargerId}/availability`)
      .set('Authorization', `Bearer ${otherHostToken}`)
      .send({
        weeklySchedule: [
          {
            dayOfWeek: 'MONDAY',
            isEnabled: true,
            slots: [{ startTime: '09:00', endTime: '18:00' }],
          },
        ],
      });
    expect(r1.status).toBe(403);
    expect(r1.body.error.code).toBe('FORBIDDEN');

    const r2 = await request(app)
      .post(`/api/chargers/${chargerId}/availability/exceptions`)
      .set('Authorization', `Bearer ${otherHostToken}`)
      .send({ date: '2026-12-25', isAvailable: false });
    expect(r2.status).toBe(403);
  });

  it('rejects invalid time ranges and overlapping slots', async () => {
    const invalidTimeOrder = await request(app)
      .put(`/api/chargers/${chargerId}/availability`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        weeklySchedule: [
          {
            dayOfWeek: 'MONDAY',
            isEnabled: true,
            slots: [{ startTime: '18:00', endTime: '09:00' }],
          },
        ],
      });
    expect(invalidTimeOrder.status).toBe(400);
    expect(invalidTimeOrder.body.error.code).toBe('VALIDATION_ERROR');

    const overlappingSlots = await request(app)
      .put(`/api/chargers/${chargerId}/availability`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        weeklySchedule: [
          {
            dayOfWeek: 'TUESDAY',
            isEnabled: true,
            slots: [
              { startTime: '09:00', endTime: '13:00' },
              { startTime: '12:00', endTime: '16:00' },
            ],
          },
        ],
      });
    expect(overlappingSlots.status).toBe(400);
    expect(overlappingSlots.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('saves all 7 days with multiple slots per day, updates with disabled days, and verifies via GET', async () => {
    const allSevenDaysRes = await request(app)
      .put(`/api/chargers/${chargerId}/availability`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        weeklySchedule: [
          {
            dayOfWeek: 'MONDAY',
            isEnabled: true,
            slots: [
              { startTime: '06:00', endTime: '11:00' },
              { startTime: '13:00', endTime: '21:00' },
            ],
          },
          {
            dayOfWeek: 'TUESDAY',
            isEnabled: true,
            slots: [
              { startTime: '07:00', endTime: '12:00' },
              { startTime: '14:00', endTime: '20:00' },
            ],
          },
          {
            dayOfWeek: 'WEDNESDAY',
            isEnabled: true,
            slots: [
              { startTime: '08:00', endTime: '12:00' },
              { startTime: '15:00', endTime: '22:00' },
            ],
          },
          {
            dayOfWeek: 'THURSDAY',
            isEnabled: true,
            slots: [
              { startTime: '08:00', endTime: '13:00' },
              { startTime: '16:00', endTime: '21:00' },
            ],
          },
          {
            dayOfWeek: 'FRIDAY',
            isEnabled: true,
            slots: [
              { startTime: '09:00', endTime: '13:00' },
              { startTime: '14:30', endTime: '21:30' },
            ],
          },
          {
            dayOfWeek: 'SATURDAY',
            isEnabled: true,
            slots: [
              { startTime: '09:00', endTime: '14:00' },
              { startTime: '16:00', endTime: '22:00' },
            ],
          },
          {
            dayOfWeek: 'SUNDAY',
            isEnabled: true,
            slots: [
              { startTime: '10:00', endTime: '13:00' },
              { startTime: '15:00', endTime: '19:00' },
            ],
          },
        ],
      });

    expect(allSevenDaysRes.status).toBe(200);
    expect(allSevenDaysRes.body.data.weeklySchedule).toHaveLength(7);
    for (const day of allSevenDaysRes.body.data.weeklySchedule as {
      isEnabled: boolean;
      slots: unknown[];
    }[]) {
      expect(day.isEnabled).toBe(true);
      expect(day.slots).toHaveLength(2);
    }

    // Update existing schedule with some disabled days
    const putRes = await request(app)
      .put(`/api/chargers/${chargerId}/availability`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        weeklySchedule: [
          {
            dayOfWeek: 'MONDAY',
            isEnabled: true,
            slots: [
              { startTime: '08:00', endTime: '12:00' },
              { startTime: '14:00', endTime: '20:00' },
            ],
          },
          {
            dayOfWeek: 'TUESDAY',
            isEnabled: false,
            slots: [],
          },
          {
            dayOfWeek: 'WEDNESDAY',
            isEnabled: true,
            slots: [{ startTime: '09:00', endTime: '18:00' }],
          },
          {
            dayOfWeek: 'THURSDAY',
            isEnabled: false,
            slots: [],
          },
          {
            dayOfWeek: 'FRIDAY',
            isEnabled: true,
            slots: [{ startTime: '09:30', endTime: '18:30' }],
          },
          {
            dayOfWeek: 'SATURDAY',
            isEnabled: false,
            slots: [],
          },
          {
            dayOfWeek: 'SUNDAY',
            isEnabled: false,
            slots: [],
          },
        ],
      });

    expect(putRes.status).toBe(200);
    expect(putRes.body.data.timezone).toBe('Asia/Kolkata');
    expect(putRes.body.data.weeklySchedule).toHaveLength(7);

    const monday = putRes.body.data.weeklySchedule.find(
      (d: { dayOfWeek: string }) => d.dayOfWeek === 'MONDAY'
    );
    const tuesday = putRes.body.data.weeklySchedule.find(
      (d: { dayOfWeek: string }) => d.dayOfWeek === 'TUESDAY'
    );
    expect(monday.isEnabled).toBe(true);
    expect(monday.slots).toHaveLength(2);
    expect(monday.slots[0]).toMatchObject({
      startTime: '08:00',
      endTime: '12:00',
    });
    expect(tuesday.isEnabled).toBe(false);
    expect(tuesday.slots).toEqual([]);

    // Public GET check on a Monday (2026-12-21 is Monday)
    const publicGet = await request(app)
      .get(`/api/chargers/${chargerId}/availability`)
      .query({ date: '2026-12-21' });
    expect(publicGet.status).toBe(200);
    expect(publicGet.body.data.effectiveSchedule).toMatchObject({
      date: '2026-12-21',
      dayOfWeek: 'MONDAY',
      source: 'WEEKLY',
      isAvailable: true,
    });
    expect(publicGet.body.data.effectiveSchedule.slots).toHaveLength(2);

    const publicGetDisabled = await request(app)
      .get(`/api/chargers/${chargerId}/availability`)
      .query({ date: '2026-12-22' });
    expect(publicGetDisabled.status).toBe(200);
    expect(publicGetDisabled.body.data.effectiveSchedule).toMatchObject({
      date: '2026-12-22',
      dayOfWeek: 'TUESDAY',
      source: 'WEEKLY',
      isAvailable: false,
      slots: [],
    });
  });

  it('blocks a date, rejects duplicates, overrides weekly schedule, and reverts after deletion', async () => {
    const blockMonday = await request(app)
      .post(`/api/chargers/${chargerId}/availability/exceptions`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        date: '2026-12-21',
        isAvailable: false,
        reason: 'Society maintenance',
      });
    expect(blockMonday.status).toBe(201);
    const blockedId = blockMonday.body.data.exception.id as string;

    const dupRes = await request(app)
      .post(`/api/chargers/${chargerId}/availability/exceptions`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        date: '2026-12-21',
        isAvailable: false,
      });
    expect(dupRes.status).toBe(409);

    const checkBlocked = await request(app)
      .get(`/api/chargers/${chargerId}/availability`)
      .query({ date: '2026-12-21' });
    expect(checkBlocked.status).toBe(200);
    expect(checkBlocked.body.data.effectiveSchedule).toMatchObject({
      date: '2026-12-21',
      source: 'EXCEPTION',
      isAvailable: false,
      reason: 'Society maintenance',
      slots: [],
    });

    const unauthDel = await request(app)
      .delete(`/api/chargers/${chargerId}/availability/exceptions/${blockedId}`)
      .set('Authorization', `Bearer ${otherHostToken}`);
    expect(unauthDel.status).toBe(403);

    const delBlocked = await request(app)
      .delete(`/api/chargers/${chargerId}/availability/exceptions/${blockedId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(delBlocked.status).toBe(200);

    const checkReverted = await request(app)
      .get(`/api/chargers/${chargerId}/availability`)
      .query({ date: '2026-12-21' });
    expect(checkReverted.body.data.effectiveSchedule).toMatchObject({
      source: 'WEEKLY',
      isAvailable: true,
    });
  });

  it('supports custom date availability overriding a disabled weekly day', async () => {
    const customSunday = await request(app)
      .post(`/api/chargers/${chargerId}/availability/exceptions`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        date: '2026-12-27',
        isAvailable: true,
        reason: 'Special weekend hours',
        slots: [{ startTime: '10:00', endTime: '15:00' }],
      });
    expect(customSunday.status).toBe(201);
    const customId = customSunday.body.data.exception.id as string;

    const checkCustom = await request(app)
      .get(`/api/chargers/${chargerId}/availability`)
      .query({ date: '2026-12-27' });
    expect(checkCustom.status).toBe(200);
    expect(checkCustom.body.data.effectiveSchedule).toMatchObject({
      date: '2026-12-27',
      dayOfWeek: 'SUNDAY',
      source: 'EXCEPTION',
      isAvailable: true,
    });
    expect(checkCustom.body.data.effectiveSchedule.slots).toHaveLength(1);

    const delCustom = await request(app)
      .delete(`/api/chargers/${chargerId}/availability/exceptions/${customId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(delCustom.status).toBe(200);
  });
});
