import crypto from 'crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';

function getFutureDate(daysAhead: number): string {
  const date = new Date(Date.now() + daysAhead * 86400000);
  return date.toISOString().slice(0, 10);
}

describe('Phase 08 — In-App Notifications System API', () => {
  const createdUserIds: string[] = [];
  const createdChargerIds: string[] = [];
  const suffix = crypto.randomUUID().slice(0, 8);
  const password = 'NotifyUser123';

  let hostToken = '';
  let hostId = '';
  let custAToken = '';
  let custAId = '';
  let custBToken = '';
  let custBId = '';

  let chargerId = '';

  let bookingForConfirmAndCompleteId = '';
  let bookingForRejectId = '';
  let bookingForCustomerCancelId = '';
  let bookingForHostCancelId = '';

  beforeAll(async () => {
    const [regHost, regCustA, regCustB] = await Promise.all([
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Notify Host',
          email: `p8.host.${suffix}@example.com`,
          password,
        }),
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Notify Customer A',
          email: `p8.custa.${suffix}@example.com`,
          password,
        }),
      request(app)
        .post('/api/auth/register')
        .send({
          name: 'Notify Customer B',
          email: `p8.custb.${suffix}@example.com`,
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
        fullName: 'Notify Host',
        phone: '9876543299',
        addressLine: '42 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560001',
        acceptedTerms: true,
      });
    const hostProfileId = obRes.body.data.hostProfile.id as string;

    const chargerRes = await request(app)
      .post('/api/chargers')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        title: `Notify Charger ${suffix}`,
        description: '7.4kW AC wallbox.',
        address: '42 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560001',
        connectorType: 'TYPE_2_AC',
        chargerPowerKw: 7.4,
        pricingType: 'PER_HOUR',
        price: 100,
        isAvailable: true,
      });
    chargerId = chargerRes.body.data.charger.id as string;
    createdChargerIds.push(chargerId);
    expect(hostProfileId).toBeTruthy();

    const weeklySchedule = [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
      'SUNDAY',
    ].map((dayOfWeek) => ({
      dayOfWeek,
      isEnabled: true,
      slots: [{ startTime: '00:00', endTime: '23:59' }],
    }));

    const availRes = await request(app)
      .put(`/api/chargers/${chargerId}/availability`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ weeklySchedule });
    expect(availRes.status).toBe(200);
  }, 60000);

  afterAll(async () => {
    vi.restoreAllMocks();
    if (createdUserIds.length > 0) {
      await prisma.notification.deleteMany({
        where: {
          OR: [
            { recipientId: { in: createdUserIds } },
            { actorId: { in: createdUserIds } },
          ],
        },
      });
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
  });

  it('rejects unauthenticated notification requests and invalid notification ids', async () => {
    const unauth = await request(app).get('/api/notifications');
    expect(unauth.status).toBe(401);

    const badId = await request(app)
      .patch('/api/notifications/not-a-uuid/read')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(badId.status).toBe(400);
  });

  it('generates host notification on booking creation and customer notifications on confirm & complete', async () => {
    const bookingDate = getFutureDate(2);
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({
        chargerId,
        bookingDate,
        startTime: '10:00',
        endTime: '11:00',
      });
    expect(createRes.status).toBe(201);
    bookingForConfirmAndCompleteId = createRes.body.data.booking.id;

    // Host receives BOOKING_REQUEST
    const hostList1 = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${hostToken}`);
    expect(hostList1.status).toBe(200);
    const reqNotif = hostList1.body.data.notifications.find(
      (n: { relatedBookingId: string; type: string }) =>
        n.relatedBookingId === bookingForConfirmAndCompleteId &&
        n.type === 'BOOKING_REQUEST'
    );
    expect(reqNotif).toBeTruthy();
    expect(reqNotif.message).toContain('Notify Customer A');
    expect(reqNotif.message).toContain(`Notify Charger ${suffix}`);
    expect(reqNotif.message).toContain(bookingDate);
    expect(reqNotif.message).toContain('10:00–11:00');

    // Host confirms booking -> customer receives BOOKING_CONFIRMED
    const confirmRes = await request(app)
      .patch(`/api/bookings/${bookingForConfirmAndCompleteId}/confirm`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});
    expect(confirmRes.status).toBe(200);

    // Host completes booking -> customer receives BOOKING_COMPLETED
    const completeRes = await request(app)
      .patch(`/api/bookings/${bookingForConfirmAndCompleteId}/complete`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({});
    expect(completeRes.status).toBe(200);

    const custList = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(custList.status).toBe(200);
    const custTypes = custList.body.data.notifications.map(
      (n: { type: string }) => n.type
    );
    expect(custTypes).toContain('BOOKING_CONFIRMED');
    expect(custTypes).toContain('BOOKING_COMPLETED');

    const completedNotif = custList.body.data.notifications.find(
      (n: { type: string }) => n.type === 'BOOKING_COMPLETED'
    );
    expect(completedNotif.message.toLowerCase()).toContain('review');
  });

  it(
    'generates notifications on booking rejection, customer cancellation, host cancellation, and review creation',
    async () => {
      const dReject = getFutureDate(3);
      const dCustCancel = getFutureDate(4);
      const dHostCancel = getFutureDate(5);

      const bReject = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${custAToken}`)
        .send({
          chargerId,
          bookingDate: dReject,
          startTime: '10:00',
          endTime: '11:00',
        });
      const bCustCancel = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${custAToken}`)
        .send({
          chargerId,
          bookingDate: dCustCancel,
          startTime: '10:00',
          endTime: '11:00',
        });
      const bHostCancel = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${custAToken}`)
        .send({
          chargerId,
          bookingDate: dHostCancel,
          startTime: '10:00',
          endTime: '11:00',
        });

      expect(bReject.status).toBe(201);
      expect(bCustCancel.status).toBe(201);
      expect(bHostCancel.status).toBe(201);

      bookingForRejectId = bReject.body.data.booking.id;
      bookingForCustomerCancelId = bCustCancel.body.data.booking.id;
      bookingForHostCancelId = bHostCancel.body.data.booking.id;

      const [rejRes, custCancelRes, hostCancelRes, revRes] = await Promise.all([
        request(app)
          .patch(`/api/bookings/${bookingForRejectId}/reject`)
          .set('Authorization', `Bearer ${hostToken}`)
          .send({}),
        request(app)
          .patch(`/api/bookings/${bookingForCustomerCancelId}/cancel`)
          .set('Authorization', `Bearer ${custAToken}`)
          .send({}),
        request(app)
          .patch(`/api/bookings/${bookingForHostCancelId}/cancel`)
          .set('Authorization', `Bearer ${hostToken}`)
          .send({}),
        request(app)
          .post('/api/reviews')
          .set('Authorization', `Bearer ${custAToken}`)
          .send({
            bookingId: bookingForConfirmAndCompleteId,
            rating: 5,
            comment: 'Great host!',
          }),
      ]);

      expect(rejRes.status).toBe(200);
      expect(custCancelRes.status).toBe(200);
      expect(hostCancelRes.status).toBe(200);
      expect(revRes.status).toBe(201);

      const [hostNotifs, custNotifs] = await Promise.all([
        request(app)
          .get('/api/notifications?limit=20')
          .set('Authorization', `Bearer ${hostToken}`),
        request(app)
          .get('/api/notifications?limit=20')
          .set('Authorization', `Bearer ${custAToken}`),
      ]);

      const rejectedNotif = custNotifs.body.data.notifications.find(
        (n: { relatedBookingId: string; type: string }) =>
          n.relatedBookingId === bookingForRejectId &&
          n.type === 'BOOKING_REJECTED'
      );
      expect(rejectedNotif).toBeTruthy();

      const hostCancelNotif = custNotifs.body.data.notifications.find(
        (n: { relatedBookingId: string; type: string }) =>
          n.relatedBookingId === bookingForHostCancelId &&
          n.type === 'BOOKING_CANCELLED'
      );
      expect(hostCancelNotif).toBeTruthy();

      const custCancelNotifForHost = hostNotifs.body.data.notifications.find(
        (n: { relatedBookingId: string; type: string }) =>
          n.relatedBookingId === bookingForCustomerCancelId &&
          n.type === 'BOOKING_CANCELLED'
      );
      expect(custCancelNotifForHost).toBeTruthy();

      const reviewNotifForHost = hostNotifs.body.data.notifications.find(
        (n: { relatedBookingId: string; type: string }) =>
          n.relatedBookingId === bookingForConfirmAndCompleteId &&
          n.type === 'REVIEW_RECEIVED'
      );
      expect(reviewNotifForHost).toBeTruthy();
      expect(reviewNotifForHost.message).toContain('Notify Customer A');
      expect(reviewNotifForHost.message).toContain('5-star');
    },
    60000
  );

  it('does not fail booking creation if notification persistence throws', async () => {
    const spy = vi
      .spyOn(prisma.notification, 'create')
      .mockRejectedValueOnce(new Error('Simulated notification DB failure'));

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${custAToken}`)
      .send({
        chargerId,
        bookingDate: getFutureDate(6),
        startTime: '12:00',
        endTime: '13:00',
      });

    spy.mockRestore();
    expect(res.status).toBe(201);
    expect(res.body.data.booking.id).toBeTruthy();
  });

  it('supports unread count, pagination, unread filtering, ownership checks, mark-read, mark-all-read, and delete', async () => {
    const countRes = await request(app)
      .get('/api/notifications/unread-count')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(countRes.status).toBe(200);
    const initialUnread = countRes.body.data.unreadCount as number;
    expect(initialUnread).toBeGreaterThanOrEqual(3);

    // Pagination page 1 limit 2
    const page1 = await request(app)
      .get('/api/notifications?page=1&limit=2')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(page1.status).toBe(200);
    expect(page1.body.data.notifications.length).toBe(2);
    expect(page1.body.data.pagination.hasNextPage).toBe(true);

    const firstId = page1.body.data.notifications[0].id as string;

    // Customer B cannot read or delete Customer A's notification
    const otherRead = await request(app)
      .patch(`/api/notifications/${firstId}/read`)
      .set('Authorization', `Bearer ${custBToken}`);
    expect(otherRead.status).toBe(403);

    const otherDelete = await request(app)
      .delete(`/api/notifications/${firstId}`)
      .set('Authorization', `Bearer ${custBToken}`);
    expect(otherDelete.status).toBe(403);

    // Mark one as read
    const markOne = await request(app)
      .patch(`/api/notifications/${firstId}/read`)
      .set('Authorization', `Bearer ${custAToken}`);
    expect(markOne.status).toBe(200);
    expect(markOne.body.data.notification.isRead).toBe(true);

    // Unread filter excludes the read item
    const unreadList = await request(app)
      .get('/api/notifications?unreadOnly=true&limit=50')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(unreadList.status).toBe(200);
    expect(
      unreadList.body.data.notifications.some(
        (n: { id: string }) => n.id === firstId
      )
    ).toBe(false);
    expect(unreadList.body.data.unreadCount).toBe(initialUnread - 1);

    // Delete own notification
    const delOwn = await request(app)
      .delete(`/api/notifications/${firstId}`)
      .set('Authorization', `Bearer ${custAToken}`);
    expect(delOwn.status).toBe(200);

    // Mark all remaining as read
    const markAll = await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(markAll.status).toBe(200);
    expect(markAll.body.data.unreadCount).toBe(0);

    const countAfterAll = await request(app)
      .get('/api/notifications/unread-count')
      .set('Authorization', `Bearer ${custAToken}`);
    expect(countAfterAll.body.data.unreadCount).toBe(0);
  });
});
