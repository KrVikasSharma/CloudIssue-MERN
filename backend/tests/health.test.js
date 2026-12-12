import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('health endpoint', () => {
  it('returns a healthy response without requiring MongoDB', async () => {
    const app = createApp();
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(response.body).not.toHaveProperty('config');
    expect(response.body).not.toHaveProperty('credentials');
  });

  it('returns a sanitized 404 for unknown routes', async () => {
    const app = createApp();
    const response = await request(app).get('/api/not-a-route');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: { message: 'Route not found' } });
    expect(response.body).not.toHaveProperty('stack');
  });

  it('sets Helmet security headers', async () => {
    const response = await request(createApp()).get('/api/health');

    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('SAMEORIGIN');
  });

  it('authorizes the configured frontend origin', async () => {
    const response = await request(createApp())
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );
  });

  it('does not authorize an unapproved origin', async () => {
    const response = await request(createApp())
      .get('/api/health')
      .set('Origin', 'https://unapproved.example');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('returns a sanitized 400 for malformed JSON', async () => {
    const response = await request(createApp())
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"invalid":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: { message: 'Malformed JSON request' },
    });
  });

  it('returns a sanitized 413 for oversized JSON', async () => {
    const body = JSON.stringify({ value: 'x'.repeat(10 * 1024) });
    const response = await request(createApp())
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send(body);

    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      error: { message: 'Request body too large' },
    });
  });

  it('returns 429 after exceeding the API rate limit', async () => {
    const app = createApp();
    let response;

    for (let requestNumber = 0; requestNumber < 101; requestNumber += 1) {
      response = await request(app).get('/api/health');
    }

    expect(response.status).toBe(429);
    expect(response.body).toEqual({ error: { message: 'Too many requests' } });
  });
});
