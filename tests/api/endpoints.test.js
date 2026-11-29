import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../app.js';

describe('GET /api/health', () => {
  it('should return status ok with 200', async () => {
    const response = await request(app).get('/api/health').expect(200);

    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body).toHaveProperty('timestamp');
  });
});

describe('POST /api/auth/register', () => {
  it('should return 201 with the new user and no password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Amina', email: 'Amina@Example.com', password: 'secret123' })
      .expect(201);

    expect(response.body).toEqual({
      message: 'User registered',
      user: {
        id: expect.stringMatching(/^USR-[0-9A-F]{12}$/),
        name: 'Amina',
        email: 'amina@example.com',
      },
    });
    expect(response.body.user).not.toHaveProperty('password');
  });

  it('should reject registration without required fields', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com' });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });
});

describe('Unknown routes', () => {
  it('should return 404 for a route that does not exist', async () => {
    const response = await request(app).get('/api/does-not-exist').expect(404);

    expect(response.body).toEqual({ error: 'Not found' });
  });
});
