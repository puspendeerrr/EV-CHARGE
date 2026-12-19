import crypto from 'crypto';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';

describe('Phase 02 — Customer Dashboard & Host Onboarding API', () => {
  const createdUserIds: string[] = [];
  const suffix = crypto.randomUUID().slice(0, 8);
  const userAEmail = `phase2.usera.${suffix}@example.com`;
  const userBEmail = `phase2.userb.${suffix}@example.com`;
  const password = 'ChargeUser123';

  let tokenA = '';
  let userAId = '';
  let tokenB = '';
  let userBId = '';

  afterAll(async () => {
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

  it('blocks unauthenticated access to customer dashboard and host endpoints', async () => {
    const r1 = await request(app).get('/api/dashboard/customer');
    const r2 = await request(app).post('/api/host/onboarding').send({});
    const r3 = await request(app).get('/api/host/profile');
    const r4 = await request(app).get('/api/host/dashboard');

    expect(r1.status).toBe(401);
    expect(r2.status).toBe(401);
    expect(r3.status).toBe(401);
    expect(r4.status).toBe(401);
  });

  it('allows authenticated USER to access customer dashboard before onboarding', async () => {
    const regA = await request(app).post('/api/auth/register').send({
      name: 'Priya Nair',
      email: userAEmail,
      password,
    });
    expect(regA.status).toBe(201);
    tokenA = regA.body.data.accessToken;
    userAId = regA.body.data.user.id;
    createdUserIds.push(userAId);

    const dashRes = await request(app)
      .get('/api/dashboard/customer')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.user).toMatchObject({
      id: userAId,
      name: 'Priya Nair',
      isHostOnboarded: false,
    });
    expect(dashRes.body.data.hostProfile).toBeNull();
    expect(dashRes.body.data.bookings).toEqual([]);
    expect(dashRes.body.data.savedChargers).toEqual([]);
  });

  it('blocks host profile and host dashboard before onboarding is completed', async () => {
    const profileRes = await request(app)
      .get('/api/host/profile')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(profileRes.status).toBe(403);
    expect(profileRes.body.error.code).toBe('HOST_ONBOARDING_REQUIRED');

    const hostDashRes = await request(app)
      .get('/api/host/dashboard')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(hostDashRes.status).toBe(403);
    expect(hostDashRes.body.error.code).toBe('HOST_ONBOARDING_REQUIRED');
  });

  it('validates Indian PIN code, phone, and terms on host onboarding', async () => {
    const invalidRes = await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        fullName: 'Priya Nair',
        phone: '12345',
        addressLine: '12 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '012345',
        acceptedTerms: false,
      });

    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('completes host onboarding, updates isHostOnboarded, and preserves customer access', async () => {
    const onboardRes = await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        fullName: 'Priya Nair',
        phone: '9876543210',
        addressLine: '12 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        acceptedTerms: true,
      });

    expect(onboardRes.status).toBe(201);
    expect(onboardRes.body.data.user).toMatchObject({
      id: userAId,
      role: 'USER',
      isHostOnboarded: true,
    });
    expect(onboardRes.body.data.hostProfile).toMatchObject({
      userId: userAId,
      fullName: 'Priya Nair',
      phone: '+919876543210',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560038',
      acceptedTerms: true,
    });

    const hostDashRes = await request(app)
      .get('/api/host/dashboard')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(hostDashRes.status).toBe(200);
    expect(hostDashRes.body.data.hostProfile.city).toBe('Bengaluru');
    expect(hostDashRes.body.data.stats).toEqual({
      totalChargers: 0,
      pendingBookingRequests: 0,
      totalEarningsInr: 0,
    });
    expect(hostDashRes.body.data.chargers).toEqual([]);
    expect(hostDashRes.body.data.bookingRequests).toEqual([]);
    expect(hostDashRes.body.data.earningsHistory).toEqual([]);

    const customerDashRes = await request(app)
      .get('/api/dashboard/customer')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(customerDashRes.status).toBe(200);
    expect(customerDashRes.body.data.user.isHostOnboarded).toBe(true);
    expect(customerDashRes.body.data.hostProfile.pinCode).toBe('560038');
  });

  it('prevents duplicate host onboarding with 409', async () => {
    const dupRes = await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        fullName: 'Priya Nair',
        phone: '+919876543210',
        addressLine: '12 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        acceptedTerms: true,
      });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('HOST_ALREADY_ONBOARDED');
  });

  it('isolates host profile and dashboard ownership per authenticated user', async () => {
    const regB = await request(app).post('/api/auth/register').send({
      name: 'Rohan Mehta',
      email: userBEmail,
      password,
    });
    expect(regB.status).toBe(201);
    tokenB = regB.body.data.accessToken;
    userBId = regB.body.data.user.id;
    createdUserIds.push(userBId);

    const profileB = await request(app)
      .get('/api/host/profile')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(profileB.status).toBe(403);
    expect(profileB.body.error.code).toBe('HOST_ONBOARDING_REQUIRED');

    const profileA = await request(app)
      .get('/api/host/profile')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(profileA.status).toBe(200);
    expect(profileA.body.data.hostProfile.userId).toBe(userAId);
  });
});
