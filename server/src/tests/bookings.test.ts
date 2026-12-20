import crypto from 'crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';

function getFutureDateByWeekday(targetUtcDay: number, weeksAhead = 2): string {
  const now = new Date();
  const base = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 7 * weeksAhead)
  );
  const diff = (targetUtcDay - base.getUTCDay() + 7) % 7;
  base.setUTCDate(base.getUTCDate() + diff);
  return base.toISOString().slice(0, 10);
}

describe('Phase 06 — Booking System API', () => {
  const createdUserIds: string[] = [];
  const createdChargerIds: string[] = [];
  const suffix = crypto.randomUUID().slice(0, 8);
  const password = 'ChargeUser123';

  let hostToken = '';
  let hostUserId = '';
  let customerAToken = '';
  let customerAId = '';
  let customerBToken = '';
  let customerBId = '';

  let hourlyChargerId = '';
  let kwhChargerId = '';
  let unavailableChargerId = '';

  // Future Monday & Tuesday & blocked Monday dates
  const futureMonday1 = getFutureDateByWeekday(1, 2);
  const futureMonday2 = getFutureDateByWeekday(1, 3);
  const futureMonday3 = getFutureDateByWeekday(1, 4);
  const futureTuesday = getFutureDateByWeekday(2, 2);
  const blockedMonday = getFutureDateByWeekday(1, 5);

  beforeAll(async () => {
    const [regHost, regCustA, regCustB] = await Promise.all([
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Booking Host',
          email: `p6.host.${suffix}@example.com`,
          password,
        }),
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Customer Alpha',
          email: `p6.custa.${suffix}@example.com`,
          password,
        }),
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Customer Beta',
          email: `p6.custb.${suffix}@example.com`,
          password,
        }),
    ]);

    hostToken = regHost.body.data.accessToken;
    hostUserId = regHost.body.data.user.id;
    customerAToken = regCustA.body.data.accessToken;
    customerAId = regCustA.body.data.user.id;
    customerBToken = regCustB.body.data.accessToken;
    customerBId = regCustB.body.data.user.id;
    createdUserIds.push(hostUserId, customerAId, customerBId);

    const obRes = await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        fullName: 'Booking Host',
        phone: '9876543230',
        addressLine: '100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        acceptedTerms: true,
      });
    const hostProfileId = obRes.body.data.hostProfile.id as string;

    hourlyChargerId = crypto.randomUUID();
    kwhChargerId = crypto.randomUUID();
    unavailableChargerId = crypto.randomUUID();
    createdChargerIds.push(hourlyChargerId, kwhChargerId, unavailableChargerId);

    await prisma.charger.createMany({
      data: [
        {
          id: hourlyChargerId,
          hostProfileId,
          title: `Hourly Charger ${suffix}`,
          description: '7.4kW AC wallbox billed per hour.',
          address: '12 Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pinCode: '560038',
          connectorType: 'TYPE_2_AC',
          chargerPowerKw: 7.4,
          pricingType: 'PER_HOUR',
          price: 120,
          isAvailable: true,
        },
        {
          id: kwhChargerId,
          hostProfileId,
          title: `Per-kWh Charger ${suffix}`,
          description: '30kW CCS2 fast charger billed per kWh.',
          address: '24 Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pinCode: '560038',
          connectorType: 'CCS2_DC',
          chargerPowerKw: 30,
          pricingType: 'PER_KWH',
          price: 20,
          isAvailable: true,
        },
        {
          id: unavailableChargerId,
          hostProfileId,
          title: `Paused Charger ${suffix}`,
          description: 'Currently unavailable charger.',
          address: '36 Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pinCode: '560038',
          connectorType: 'SOCKET_15A',
          chargerPowerKw: 3.3,
          pricingType: 'PER_HOUR',
          price: 60,
          isAvailable: false,
        },
      ],
    });

    await Promise.all([
      request(app)
        .put(`/api/chargers/${hourlyChargerId}/availability`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          weeklySchedule: [
            {
              dayOfWeek: 'MONDAY',
              isEnabled: true,
              slots: [{ startTime: '09:00', endTime: '18:00' }],
            },
            { dayOfWeek: 'TUESDAY', isEnabled: false, slots: [] },
          ],
        }),
      request(app)
        .put(`/api/chargers/${kwhChargerId}/availability`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          weeklySchedule: [
            {
              dayOfWeek: 'MONDAY',
              isEnabled: true,
              slots: [{ startTime: '09:00', endTime: '18:00' }],
            },
            { dayOfWeek: 'TUESDAY', isEnabled: false, slots: [] },
          ],
        }),
      request(app)
        .post(`/api/chargers/${hourlyChargerId}/availability/exceptions`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          date: blockedMonday,
          isAvailable: false,
          reason: 'Scheduled maintenance',
        }),
    ]);
  }, 60000);

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await prisma.booking.deleteMany({
        where: {
          OR: [
            { customerId: { in: createdUserIds } },
            { hostId: { in: createdUserIds } },
          ],
        },
      });
    }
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

  it('rejects booking own charger, unavailable charger, past date, and invalid time range', async () => {
    const ownRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureMonday1,
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(ownRes.status).toBe(400);
    expect(ownRes.body.error.code).toBe('CANNOT_BOOK_OWN_CHARGER');

    const unavailRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: unavailableChargerId,
        bookingDate: futureMonday1,
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(unavailRes.status).toBe(400);
    expect(unavailRes.body.error.code).toBe('CHARGER_UNAVAILABLE');

    const pastRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: '2020-01-01',
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(pastRes.status).toBe(400);
    expect(pastRes.body.error.code).toBe('BOOKING_IN_PAST');

    const badTimeRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureMonday1,
        startTime: '12:00',
        endTime: '11:00',
      });
    expect(badTimeRes.status).toBe(400);
    expect(badTimeRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects booking outside weekly availability and on blocked dates', async () => {
    const disabledDayRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureTuesday,
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(disabledDayRes.status).toBe(400);
    expect(disabledDayRes.body.error.code).toBe('OUTSIDE_AVAILABILITY');

    const outsideHoursRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureMonday1,
        startTime: '17:00',
        endTime: '19:00',
      });
    expect(outsideHoursRes.status).toBe(400);
    expect(outsideHoursRes.body.error.code).toBe('OUTSIDE_AVAILABILITY');

    const blockedDateRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: blockedMonday,
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(blockedDateRes.status).toBe(400);
    expect(blockedDateRes.body.error.code).toBe('OUTSIDE_AVAILABILITY');
  });

  it('calculates HOURLY and PER_KWH pricing on server and prevents overlapping bookings', async () => {
    // 1.5 hours @ ₹120/hr = ₹180 (server ignores any client-provided totalAmount)
    const hourlyRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureMonday1,
        startTime: '10:00',
        endTime: '11:30',
        totalAmount: 1,
        customerNote: 'Arriving in Tata Nexon EV',
      });

    expect(hourlyRes.status).toBe(201);
    const hourlyBooking = hourlyRes.body.data.booking;
    expect(hourlyBooking.bookingNumber).toMatch(/^VS-\d{8}-[A-F0-9]{6}$/);
    expect(hourlyBooking.durationMinutes).toBe(90);
    expect(hourlyBooking.unitPrice).toBe(120);
    expect(hourlyBooking.totalAmount).toBe(180);
    expect(hourlyBooking.status).toBe('PENDING');

    // Overlapping booking rejected (11:00-12:00 overlaps 10:00-11:30)
    const overlapRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureMonday1,
        startTime: '11:00',
        endTime: '12:00',
      });
    expect(overlapRes.status).toBe(409);
    expect(overlapRes.body.error.code).toBe('BOOKING_OVERLAP');

    // PER_KWH without estimatedEnergyKwh rejected
    const missingKwhRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: kwhChargerId,
        bookingDate: futureMonday1,
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(missingKwhRes.status).toBe(400);

    // PER_KWH with 12.5 kWh @ ₹20/kWh = ₹250
    const kwhRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: kwhChargerId,
        bookingDate: futureMonday1,
        startTime: '10:00',
        endTime: '11:00',
        estimatedEnergyKwh: 12.5,
      });
    expect(kwhRes.status).toBe(201);
    expect(kwhRes.body.data.booking.totalAmount).toBe(250);
    expect(kwhRes.body.data.booking.isEstimatedPricing).toBe(true);
  });

  it('prevents simultaneous concurrent booking attempts for the same slot', async () => {
    const payload = {
      chargerId: hourlyChargerId,
      bookingDate: futureMonday2,
      startTime: '10:00',
      endTime: '11:00',
    };

    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send(payload),
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${customerBToken}`)
        .send(payload),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('enforces participant isolation, status transitions, cancellation, and completion rules', async () => {
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureMonday3,
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(createRes.status).toBe(201);
    const bookingId = createRes.body.data.booking.id as string;

    // Customer B cannot view Customer A's booking
    const viewOther = await request(app)
      .get(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${customerBToken}`);
    expect(viewOther.status).toBe(403);

    // Non-owner cannot confirm or reject
    const nonOwnerConfirm = await request(app)
      .patch(`/api/bookings/${bookingId}/confirm`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({});
    expect(nonOwnerConfirm.status).toBe(403);

    // Cannot mark PENDING booking completed directly
    const earlyComplete = await request(app)
      .patch(`/api/bookings/${bookingId}/complete`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});
    expect(earlyComplete.status).toBe(400);
    expect(earlyComplete.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    // Host confirms -> completes
    const confirmRes = await request(app)
      .patch(`/api/bookings/${bookingId}/confirm`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ hostNote: 'Gate code 4321' });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.booking.status).toBe('CONFIRMED');

    const completeRes = await request(app)
      .patch(`/api/bookings/${bookingId}/complete`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.booking.status).toBe('COMPLETED');

    // Cannot cancel completed booking
    const cancelCompleted = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({});
    expect(cancelCompleted.status).toBe(400);
    expect(cancelCompleted.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    // Create a second booking and cancel it, then verify cannot confirm cancelled
    const createRes2 = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: hourlyChargerId,
        bookingDate: futureMonday3,
        startTime: '13:00',
        endTime: '14:00',
      });
    const booking2Id = createRes2.body.data.booking.id as string;

    const cancelRes = await request(app)
      .patch(`/api/bookings/${booking2Id}/cancel`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ reason: 'Changed plans' });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('CANCELLED');

    const confirmCancelled = await request(app)
      .patch(`/api/bookings/${booking2Id}/confirm`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});
    expect(confirmCancelled.status).toBe(400);
    expect(confirmCancelled.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('preserves historical booking records if a charger is later deleted', async () => {
    const tempChargerRes = await request(app)
      .post('/api/chargers')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        title: `Deletable Charger ${suffix}`,
        description: 'Charger to verify booking snapshot preservation.',
        address: '99 Test Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        connectorType: 'TYPE_2_AC',
        chargerPowerKw: 7.4,
        pricingType: 'PER_HOUR',
        price: 100,
        isAvailable: true,
      });
    const tempChargerId = tempChargerRes.body.data.charger.id as string;
    createdChargerIds.push(tempChargerId);

    await request(app)
      .put(`/api/chargers/${tempChargerId}/availability`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        weeklySchedule: [
          {
            dayOfWeek: 'MONDAY',
            isEnabled: true,
            slots: [{ startTime: '09:00', endTime: '18:00' }],
          },
        ],
      });

    const bRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: tempChargerId,
        bookingDate: futureMonday1,
        startTime: '10:00',
        endTime: '11:00',
      });
    const bId = bRes.body.data.booking.id as string;

    // Cannot delete while PENDING
    const blockedDelete = await request(app)
      .delete(`/api/chargers/${tempChargerId}`)
      .set('Authorization', `Bearer ${hostToken}`);
    expect(blockedDelete.status).toBe(409);

    // Confirm and complete -> then delete charger
    await request(app)
      .patch(`/api/bookings/${bId}/confirm`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});
    await request(app)
      .patch(`/api/bookings/${bId}/complete`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});

    const deleteRes = await request(app)
      .delete(`/api/chargers/${tempChargerId}`)
      .set('Authorization', `Bearer ${hostToken}`);
    expect(deleteRes.status).toBe(200);

    // Historical booking remains accessible with snapshot fields
    const afterDelBooking = await request(app)
      .get(`/api/bookings/${bId}`)
      .set('Authorization', `Bearer ${customerAToken}`);
    expect(afterDelBooking.status).toBe(200);
    expect(afterDelBooking.body.data.booking.chargerId).toBeNull();
    expect(afterDelBooking.body.data.booking.chargerTitle).toBe(
      `Deletable Charger ${suffix}`
    );
    expect(afterDelBooking.body.data.booking.totalAmount).toBe(100);
    // Customer COMPLETED booking hides exact street address (only CONFIRMED & host receive exact address)
    expect(afterDelBooking.body.data.booking.chargerAddress).toBeNull();
  });

  it('VS-H03: reveals exact charger address only to CONFIRMED booking customers and the authorized host', async () => {
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        chargerId: kwhChargerId,
        bookingDate: futureMonday2,
        startTime: '14:00',
        endTime: '15:00',
        estimatedEnergyKwh: 10,
      });
    expect(createRes.status).toBe(201);
    const bookingId = createRes.body.data.booking.id as string;

    // 1. Customer of PENDING booking MUST NOT see exact address on booking or charger detail
    expect(createRes.body.data.booking.chargerAddress).toBeNull();
    expect(createRes.body.data.booking.isExactAddressVisible).toBe(false);

    const pendingChargerDetail = await request(app)
      .get(`/api/chargers/${kwhChargerId}`)
      .set('Authorization', `Bearer ${customerAToken}`);
    expect(pendingChargerDetail.status).toBe(200);
    expect(pendingChargerDetail.body.data.charger).not.toHaveProperty('address');

    // 2. Host ALWAYS sees exact address on host bookings
    const hostBookingsRes = await request(app)
      .get('/api/bookings/host')
      .set('Authorization', `Bearer ${hostToken}`);
    expect(hostBookingsRes.status).toBe(200);
    const hostView = (
      hostBookingsRes.body.data.bookings as {
        id: string;
        chargerAddress: string | null;
      }[]
    ).find((b) => b.id === bookingId);
    expect(hostView?.chargerAddress).toBe('24 Indiranagar');

    // 3. Host confirms booking -> Customer A now sees exact address on booking & charger detail
    const confirmRes = await request(app)
      .patch(`/api/bookings/${bookingId}/confirm`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});
    expect(confirmRes.status).toBe(200);

    const confirmedCustomerBooking = await request(app)
      .get(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${customerAToken}`);
    expect(confirmedCustomerBooking.status).toBe(200);
    expect(confirmedCustomerBooking.body.data.booking.chargerAddress).toBe(
      '24 Indiranagar'
    );
    expect(
      confirmedCustomerBooking.body.data.booking.isExactAddressVisible
    ).toBe(true);

    const confirmedChargerDetail = await request(app)
      .get(`/api/chargers/${kwhChargerId}`)
      .set('Authorization', `Bearer ${customerAToken}`);
    expect(confirmedChargerDetail.status).toBe(200);
    expect(confirmedChargerDetail.body.data.charger.address).toBe(
      '24 Indiranagar'
    );

    // 4. Unrelated Customer B cannot see booking (403) and still gets sanitized charger detail
    const unrelatedChargerDetail = await request(app)
      .get(`/api/chargers/${kwhChargerId}`)
      .set('Authorization', `Bearer ${customerBToken}`);
    expect(unrelatedChargerDetail.status).toBe(200);
    expect(unrelatedChargerDetail.body.data.charger).not.toHaveProperty(
      'address'
    );
  });
});
