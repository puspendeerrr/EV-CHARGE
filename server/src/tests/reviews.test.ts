import crypto from 'crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';

describe('Phase 07 — Reviews & Ratings API', () => {
  const createdUserIds: string[] = [];
  const createdChargerIds: string[] = [];
  const suffix = crypto.randomUUID().slice(0, 8);
  const password = 'ChargeUser123';

  let hostToken = '';
  let hostId = '';
  let custAToken = '';
  let custAId = '';
  let custBToken = '';
  let custBId = '';

  let chargerId = '';
  let deletableChargerId = '';

  let completedBookingAId = '';
  let completedBookingBId = '';
  let pendingBookingId = '';
  let cancelledBookingId = '';
  let deletableChargerBookingId = '';

  beforeAll(async () => {
    const [regHost, regCustA, regCustB] = await Promise.all([
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Review Host',
          email: `p7.host.${suffix}@example.com`,
          password,
        }),
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Reviewer Alpha',
          email: `p7.custa.${suffix}@example.com`,
          phone: `98${Math.floor(10000000 + Math.random() * 89999999)}`,
          password,
        }),
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Reviewer Beta',
          email: `p7.custb.${suffix}@example.com`,
          password,
        }),
    ]);

    hostToken = regHost.body.data.accessToken;
    hostId = regHost.body.data.user.id;
    custAToken = regCustA.body.data.accessToken;
    custAId = regCustA.body.data.user.id;
    custBToken = regCustB.body.data.accessToken;
    custBId = regCustB.body.data.user.id;
    createdUserIds.push(hostId, custAId, custBId);

    const obRes = await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        fullName: 'Review Host',
        phone: '9876543250',
        addressLine: '100 Feet Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        acceptedTerms: true,
      });
    const hostProfileId = obRes.body.data.hostProfile.id as string;

    chargerId = crypto.randomUUID();
    deletableChargerId = crypto.randomUUID();
    createdChargerIds.push(chargerId, deletableChargerId);

    await prisma.charger.createMany({
      data: [
        {
          id: chargerId,
          hostProfileId,
          title: `Reviewable Charger ${suffix}`,
          description: '7.4kW AC wallbox.',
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
          id: deletableChargerId,
          hostProfileId,
          title: `History Preserved Charger ${suffix}`,
          description: 'Charger to verify review preservation after delete.',
          address: '45 Koramangala',
          city: 'Bengaluru',
          state: 'Karnataka',
          pinCode: '560034',
          connectorType: 'CCS2_DC',
          chargerPowerKw: 30,
          pricingType: 'PER_KWH',
          price: 20,
          isAvailable: true,
        },
      ],
    });

    completedBookingAId = crypto.randomUUID();
    completedBookingBId = crypto.randomUUID();
    pendingBookingId = crypto.randomUUID();
    cancelledBookingId = crypto.randomUUID();
    deletableChargerBookingId = crypto.randomUUID();

    await prisma.booking.createMany({
      data: [
        {
          id: completedBookingAId,
          bookingNumber: `VS-20261220-${suffix.slice(0, 6).toUpperCase()}1`,
          customerId: custAId,
          hostId,
          chargerId,
          chargerTitleSnapshot: `Reviewable Charger ${suffix}`,
          chargerAddressSnapshot: '12 Indiranagar',
          chargerCitySnapshot: 'Bengaluru',
          chargerStateSnapshot: 'Karnataka',
          chargerPinCodeSnapshot: '560038',
          connectorTypeSnapshot: 'TYPE_2_AC',
          chargerPowerKwSnapshot: 7.4,
          bookingDate: '2026-12-20',
          startTime: '10:00',
          endTime: '11:00',
          durationMinutes: 60,
          pricingType: 'PER_HOUR',
          unitPrice: 120,
          totalAmount: 120,
          status: 'COMPLETED',
        },
        {
          id: completedBookingBId,
          bookingNumber: `VS-20261220-${suffix.slice(0, 6).toUpperCase()}2`,
          customerId: custBId,
          hostId,
          chargerId,
          chargerTitleSnapshot: `Reviewable Charger ${suffix}`,
          chargerAddressSnapshot: '12 Indiranagar',
          chargerCitySnapshot: 'Bengaluru',
          chargerStateSnapshot: 'Karnataka',
          chargerPinCodeSnapshot: '560038',
          connectorTypeSnapshot: 'TYPE_2_AC',
          chargerPowerKwSnapshot: 7.4,
          bookingDate: '2026-12-20',
          startTime: '12:00',
          endTime: '13:00',
          durationMinutes: 60,
          pricingType: 'PER_HOUR',
          unitPrice: 120,
          totalAmount: 120,
          status: 'COMPLETED',
        },
        {
          id: pendingBookingId,
          bookingNumber: `VS-20261220-${suffix.slice(0, 6).toUpperCase()}3`,
          customerId: custAId,
          hostId,
          chargerId,
          chargerTitleSnapshot: `Reviewable Charger ${suffix}`,
          chargerAddressSnapshot: '12 Indiranagar',
          chargerCitySnapshot: 'Bengaluru',
          chargerStateSnapshot: 'Karnataka',
          chargerPinCodeSnapshot: '560038',
          connectorTypeSnapshot: 'TYPE_2_AC',
          chargerPowerKwSnapshot: 7.4,
          bookingDate: '2026-12-21',
          startTime: '10:00',
          endTime: '11:00',
          durationMinutes: 60,
          pricingType: 'PER_HOUR',
          unitPrice: 120,
          totalAmount: 120,
          status: 'PENDING',
        },
        {
          id: cancelledBookingId,
          bookingNumber: `VS-20261220-${suffix.slice(0, 6).toUpperCase()}4`,
          customerId: custAId,
          hostId,
          chargerId,
          chargerTitleSnapshot: `Reviewable Charger ${suffix}`,
          chargerAddressSnapshot: '12 Indiranagar',
          chargerCitySnapshot: 'Bengaluru',
          chargerStateSnapshot: 'Karnataka',
          chargerPinCodeSnapshot: '560038',
          connectorTypeSnapshot: 'TYPE_2_AC',
          chargerPowerKwSnapshot: 7.4,
          bookingDate: '2026-12-22',
          startTime: '10:00',
          endTime: '11:00',
          durationMinutes: 60,
          pricingType: 'PER_HOUR',
          unitPrice: 120,
          totalAmount: 120,
          status: 'CANCELLED',
        },
        {
          id: deletableChargerBookingId,
          bookingNumber: `VS-20261220-${suffix.slice(0, 6).toUpperCase()}5`,
          customerId: custAId,
          hostId,
          chargerId: deletableChargerId,
          chargerTitleSnapshot: `History Preserved Charger ${suffix}`,
          chargerAddressSnapshot: '45 Koramangala',
          chargerCitySnapshot: 'Bengaluru',
          chargerStateSnapshot: 'Karnataka',
          chargerPinCodeSnapshot: '560034',
          connectorTypeSnapshot: 'CCS2_DC',
          chargerPowerKwSnapshot: 30,
          bookingDate: '2026-12-23',
          startTime: '10:00',
          endTime: '11:00',
          durationMinutes: 60,
          pricingType: 'PER_KWH',
          unitPrice: 20,
          estimatedEnergyKwh: 10,
          totalAmount: 200,
          status: 'COMPLETED',
        },
      ],
    });
  }, 60000);

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await prisma.review.deleteMany({
        where: {
          OR: [
            { customerId: { in: createdUserIds } },
            { hostId: { in: createdUserIds } },
          ],
        },
      });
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

  it('rejects unauthenticated review mutations and out-of-range ratings', async () => {
    const unauthRes = await request(app).post('/api/reviews').send({
      bookingId: completedBookingAId,
      rating: 5,
    });
    expect(unauthRes.status).toBe(401);

    const lowRating = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({ bookingId: completedBookingAId, rating: 0 });
    expect(lowRating.status).toBe(400);

    const highRating = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({ bookingId: completedBookingAId, rating: 6 });
    expect(highRating.status).toBe(400);

    const floatRating = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({ bookingId: completedBookingAId, rating: 4.5 });
    expect(floatRating.status).toBe(400);
  });

  it('rejects reviews for pending, cancelled, or another customer booking', async () => {
    const pendingRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({ bookingId: pendingBookingId, rating: 5 });
    expect(pendingRes.status).toBe(400);
    expect(pendingRes.body.error.code).toBe('BOOKING_NOT_COMPLETED');

    const cancelledRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({ bookingId: cancelledBookingId, rating: 4 });
    expect(cancelledRes.status).toBe(400);
    expect(cancelledRes.body.error.code).toBe('BOOKING_NOT_COMPLETED');

    const wrongCustomerRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custBToken}`)
      .send({ bookingId: completedBookingAId, rating: 3 });
    expect(wrongCustomerRes.status).toBe(403);
    expect(wrongCustomerRes.body.error.code).toBe('FORBIDDEN');
  });

  it('creates reviews, prevents duplicates, computes ratings, and omits private customer info publicly', async () => {
    const createA = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({
        bookingId: completedBookingAId,
        rating: 5,
        comment: 'Smooth charging experience!',
      });
    expect(createA.status).toBe(201);
    expect(createA.body.data.review.rating).toBe(5);

    // Duplicate review for same booking rejected
    const dupRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({ bookingId: completedBookingAId, rating: 4 });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('REVIEW_ALREADY_EXISTS');

    // Second customer submits 4-star review -> average 4.5
    const createB = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custBToken}`)
      .send({
        bookingId: completedBookingBId,
        rating: 4,
        comment: 'Good charger, easy parking.',
      });
    expect(createB.status).toBe(201);

    const publicChargerRes = await request(app).get(
      `/api/reviews/charger/${chargerId}`
    );
    expect(publicChargerRes.status).toBe(200);
    expect(publicChargerRes.body.data.summary).toEqual({
      averageRating: 4.5,
      totalReviews: 2,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 },
    });

    const firstPublicReview = publicChargerRes.body.data.reviews[0];
    expect(firstPublicReview.reviewerName).toBeTypeOf('string');
    expect(firstPublicReview.email).toBeUndefined();
    expect(firstPublicReview.phone).toBeUndefined();
    expect(firstPublicReview.customerId).toBeUndefined();

    const publicHostRes = await request(app).get(
      `/api/reviews/host/${hostId}`
    );
    expect(publicHostRes.status).toBe(200);
    expect(publicHostRes.body.data.summary.averageRating).toBe(4.5);
    expect(publicHostRes.body.data.summary.totalReviews).toBe(2);
  });

  it('enforces edit and delete ownership and updates averages', async () => {
    const myRes = await request(app)
      .get('/api/reviews/my')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(myRes.status).toBe(200);
    const reviewAId = myRes.body.data.reviews[0].id as string;

    // Customer B cannot edit or delete Customer A's review
    const unauthEdit = await request(app)
      .patch(`/api/reviews/${reviewAId}`)
      .set('Authorization', `Bearer ${custBToken}`)
      .send({ rating: 1 });
    expect(unauthEdit.status).toBe(403);

    const unauthDel = await request(app)
      .delete(`/api/reviews/${reviewAId}`)
      .set('Authorization', `Bearer ${custBToken}`);
    expect(unauthDel.status).toBe(403);

    // Owner edits 5 -> 3 (average with B's 4 becomes 3.5)
    const editRes = await request(app)
      .patch(`/api/reviews/${reviewAId}`)
      .set('Authorization', `Bearer ${custAToken}`)
      .send({ rating: 3, comment: 'Updated review comment' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.data.review.rating).toBe(3);

    const avgAfterEdit = await request(app).get(
      `/api/reviews/charger/${chargerId}`
    );
    expect(avgAfterEdit.body.data.summary.averageRating).toBe(3.5);

    // Owner deletes review -> average becomes 4
    const delRes = await request(app)
      .delete(`/api/reviews/${reviewAId}`)
      .set('Authorization', `Bearer ${custAToken}`);
    expect(delRes.status).toBe(200);

    const avgAfterDel = await request(app).get(
      `/api/reviews/charger/${chargerId}`
    );
    expect(avgAfterDel.body.data.summary.totalReviews).toBe(1);
    expect(avgAfterDel.body.data.summary.averageRating).toBe(4);
  });

  it('preserves historical review records if the charger listing is later deleted', async () => {
    const revRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({
        bookingId: deletableChargerBookingId,
        rating: 5,
        comment: 'Great 30kW DC fast charger!',
      });
    expect(revRes.status).toBe(201);
    const preservedReviewId = revRes.body.data.review.id as string;

    const delChargerRes = await request(app)
      .delete(`/api/chargers/${deletableChargerId}`)
      .set('Authorization', `Bearer ${hostToken}`);
    expect(delChargerRes.status).toBe(200);

    const myReviewsAfter = await request(app)
      .get('/api/reviews/my')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(myReviewsAfter.status).toBe(200);
    const found = (
      myReviewsAfter.body.data.reviews as {
        id: string;
        chargerId: string | null;
        chargerTitle: string;
        rating: number;
      }[]
    ).find((r) => r.id === preservedReviewId);

    expect(found).toBeDefined();
    expect(found?.chargerId).toBeNull();
    expect(found?.chargerTitle).toBe(`History Preserved Charger ${suffix}`);
    expect(found?.rating).toBe(5);

    const hostReviewsAfter = await request(app).get(
      `/api/reviews/host/${hostId}`
    );
    expect(hostReviewsAfter.status).toBe(200);
    expect(
      (hostReviewsAfter.body.data.reviews as { id: string }[]).some(
        (r) => r.id === preservedReviewId
      )
    ).toBe(true);
  });
});
