import crypto from 'crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';

describe('Phase 04 — Charger Search, Filters, Sorting & Pagination API', () => {
  const createdUserIds: string[] = [];
  const createdChargerIds: string[] = [];
  const suffix = crypto.randomUUID().slice(0, 8);
  const password = 'ChargeUser123';
  const uniqueCityTag = `SearchCity${suffix}`;
  const uniqueStateTag = `SearchState${suffix}`;

  let hostToken = '';

  beforeAll(async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Phase4 Search Host',
        email: `p4.host.${suffix}@example.com`,
        password,
      });
    hostToken = reg.body.data.accessToken;
    const userId = reg.body.data.user.id as string;
    createdUserIds.push(userId);

    const onboardRes = await request(app)
      .post('/api/host/onboarding')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        fullName: 'Phase4 Search Host',
        phone: '9876543215',
        addressLine: '100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        acceptedTerms: true,
      });
    const hostProfileId = onboardRes.body.data.hostProfile.id as string;

    const now = Date.now();
    const fixtures = [
      {
        id: crypto.randomUUID(),
        hostProfileId,
        title: `Alpha 15A Socket ${suffix}`,
        description: 'Compact 3.3 kW socket for 2W and 3W EVs.',
        address: '10 Church Street',
        city: uniqueCityTag,
        state: uniqueStateTag,
        pinCode: '560001',
        latitude: 12.975,
        longitude: 77.605,
        connectorType: 'SOCKET_15A' as const,
        chargerPowerKw: 3.3,
        pricingType: 'PER_HOUR' as const,
        price: 50,
        isAvailable: true,
        createdAt: new Date(now - 4000),
      },
      {
        id: crypto.randomUUID(),
        hostProfileId,
        title: `Beta Type 2 AC ${suffix}`,
        description: 'Dedicated 7.4 kW residential Type 2 AC wallbox.',
        address: '20 Indiranagar Main',
        city: uniqueCityTag,
        state: uniqueStateTag,
        pinCode: '560038',
        latitude: null,
        longitude: null,
        connectorType: 'TYPE_2_AC' as const,
        chargerPowerKw: 7.4,
        pricingType: 'PER_KWH' as const,
        price: 18,
        isAvailable: true,
        createdAt: new Date(now - 3000),
      },
      {
        id: crypto.randomUUID(),
        hostProfileId,
        title: `Gamma CCS2 Fast ${suffix}`,
        description: 'High-speed 30 kW CCS2 DC commercial bay charger.',
        address: '30 Koregaon Park',
        city: `Pune${suffix}`,
        state: `Maharashtra${suffix}`,
        pinCode: '411001',
        latitude: 18.5362,
        longitude: 73.894,
        connectorType: 'CCS2_DC' as const,
        chargerPowerKw: 30,
        pricingType: 'PER_KWH' as const,
        price: 24,
        isAvailable: true,
        createdAt: new Date(now - 2000),
      },
      {
        id: crypto.randomUUID(),
        hostProfileId,
        title: `Delta Type 2 Premium ${suffix}`,
        description: '22 kW Type 2 AC commercial parking bay.',
        address: '40 Whitefield Road',
        city: uniqueCityTag,
        state: uniqueStateTag,
        pinCode: '560066',
        latitude: 12.9698,
        longitude: 77.75,
        connectorType: 'TYPE_2_AC' as const,
        chargerPowerKw: 22,
        pricingType: 'PER_KWH' as const,
        price: 22,
        isAvailable: true,
        createdAt: new Date(now - 1000),
      },
      {
        id: crypto.randomUUID(),
        hostProfileId,
        title: `Hidden Unavailable ${suffix}`,
        description: 'Unavailable charger that must never appear publicly.',
        address: '50 Hidden Lane',
        city: uniqueCityTag,
        state: uniqueStateTag,
        pinCode: '560038',
        latitude: null,
        longitude: null,
        connectorType: 'TYPE_2_AC' as const,
        chargerPowerKw: 11,
        pricingType: 'PER_KWH' as const,
        price: 15,
        isAvailable: false,
        createdAt: new Date(now),
      },
    ];

    await prisma.charger.createMany({ data: fixtures });
    for (const item of fixtures) {
      createdChargerIds.push(item.id);
    }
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

  it('filters by city, state, PIN code, and excludes unavailable chargers', async () => {
    const cityRes = await request(app).get('/api/chargers').query({
      city: uniqueCityTag,
    });
    expect(cityRes.status).toBe(200);
    expect(cityRes.body.data.pagination.total).toBe(3);
    const titles = (cityRes.body.data.chargers as { title: string }[]).map(
      (c) => c.title
    );
    expect(titles).not.toContain(`Hidden Unavailable ${suffix}`);

    const pinRes = await request(app).get('/api/chargers').query({
      city: uniqueCityTag,
      pinCode: '560038',
    });
    expect(pinRes.status).toBe(200);
    expect(pinRes.body.data.pagination.total).toBe(1);
    expect(pinRes.body.data.chargers[0].title).toBe(`Beta Type 2 AC ${suffix}`);

    const stateRes = await request(app).get('/api/chargers').query({
      state: `Maharashtra${suffix}`,
    });
    expect(stateRes.status).toBe(200);
    expect(stateRes.body.data.pagination.total).toBe(1);
    expect(stateRes.body.data.chargers[0].pinCode).toBe('411001');
  });

  it('filters by search text, connectorType, pricingType, price range, and power range', async () => {
    const searchRes = await request(app).get('/api/chargers').query({
      search: `Gamma CCS2 Fast ${suffix}`,
    });
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.chargers).toHaveLength(1);

    const comboRes = await request(app).get('/api/chargers').query({
      city: uniqueCityTag,
      connectorType: 'TYPE_2_AC',
      pricingType: 'PER_KWH',
      minPrice: 17,
      maxPrice: 23,
      minPower: 10,
      maxPower: 25,
    });
    expect(comboRes.status).toBe(200);
    expect(comboRes.body.data.pagination.total).toBe(1);
    expect(comboRes.body.data.chargers[0].title).toBe(
      `Delta Type 2 Premium ${suffix}`
    );
  });

  it('supports sorting by price and power and paginates accurately', async () => {
    const priceAsc = await request(app).get('/api/chargers').query({
      city: uniqueCityTag,
      sortBy: 'price',
      sortOrder: 'asc',
    });
    expect(priceAsc.status).toBe(200);
    const prices = (priceAsc.body.data.chargers as { price: number }[]).map(
      (c) => c.price
    );
    expect(prices).toEqual([18, 22, 50]);

    const powerDesc = await request(app).get('/api/chargers').query({
      city: uniqueCityTag,
      sortBy: 'power',
      sortOrder: 'desc',
    });
    expect(powerDesc.status).toBe(200);
    const powers = (
      powerDesc.body.data.chargers as { chargerPowerKw: number }[]
    ).map((c) => c.chargerPowerKw);
    expect(powers).toEqual([22, 7.4, 3.3]);

    const page1 = await request(app).get('/api/chargers').query({
      city: uniqueCityTag,
      sortBy: 'price',
      sortOrder: 'asc',
      page: 1,
      limit: 2,
    });
    expect(page1.status).toBe(200);
    expect(page1.body.data.chargers).toHaveLength(2);
    expect(page1.body.data.pagination).toEqual({
      total: 3,
      page: 1,
      limit: 2,
      totalPages: 2,
    });

    const page2 = await request(app).get('/api/chargers').query({
      city: uniqueCityTag,
      sortBy: 'price',
      sortOrder: 'asc',
      page: 2,
      limit: 2,
    });
    expect(page2.status).toBe(200);
    expect(page2.body.data.chargers).toHaveLength(1);
    expect(page2.body.data.chargers[0].price).toBe(50);
  });

  it('rejects invalid query parameters and excessive limits with 400', async () => {
    const badLimit = await request(app)
      .get('/api/chargers')
      .query({ limit: 500 });
    expect(badLimit.status).toBe(400);
    expect(badLimit.body.error.code).toBe('VALIDATION_ERROR');

    const badPriceRange = await request(app)
      .get('/api/chargers')
      .query({ minPrice: 50, maxPrice: 10 });
    expect(badPriceRange.status).toBe(400);

    const badPin = await request(app)
      .get('/api/chargers')
      .query({ pinCode: '0123' });
    expect(badPin.status).toBe(400);

    const badConnector = await request(app)
      .get('/api/chargers')
      .query({ connectorType: 'TESLA_SUPER' });
    expect(badConnector.status).toBe(400);
  });
});
