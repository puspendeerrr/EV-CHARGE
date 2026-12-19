import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../app';

describe('Phase 10 — Production Readiness Security & Error Handling', () => {
  it('sets security headers via helmet and omits x-powered-by', async () => {
    const res = await request(app).get('/api/health');
    expect([200, 503]).toContain(res.status);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('returns 400 INVALID_JSON instead of 500 on malformed JSON payloads', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('rejects requests from unauthorized CORS origins and allows configured origin', async () => {
    const blocked = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-untrusted-site.example.com');
    expect(blocked.status).toBe(403);
    expect(blocked.body.error.code).toBe('CORS_FORBIDDEN');

    const allowed = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173'
    );
    expect(allowed.headers['access-control-allow-credentials']).toBe('true');
  });
});
