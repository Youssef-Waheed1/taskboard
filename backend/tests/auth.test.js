const request = require('supertest');
const createApp = require('../src/app');

const app = createApp();

describe('Auth API', () => {
  test('registers a new user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: '[email protected]',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('[email protected]');
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects registration with a duplicate email', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'First',
      email: '[email protected]',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Second',
      email: '[email protected]',
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
  });

  test('logs in with correct credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login User',
      email: '[email protected]',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: '[email protected]',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects login with wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login User',
      email: '[email protected]',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: '[email protected]',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
  });

  test('rejects protected route access without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
