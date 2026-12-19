import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../app';

describe('Foundation Health & Routing', () => {
  it('GET /api/health returns structured status', async () => {
    const res = await request(app).get('/api/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('server', 'ok');
    expect(res.body).toHaveProperty('database');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('GET /api/unknown returns 404 with standard error envelope', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      success: false,
      error: {
        code: 'NOT_FOUND',
      },
    });
  });
});
