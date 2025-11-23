// =============================================
// Tests de Reportes
// =============================================

const request = require('supertest');
const app = require('../src/server');

describe('Reportes', () => {
  let coordinadorToken;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'fernando.coord@dicri.gob.gt',
        password: 'Password123!',
      });
    coordinadorToken = res.body.token;
  });

  describe('GET /api/reportes/dashboard', () => {
    test('Debe retornar datos del dashboard', async () => {
      const res = await request(app)
        .get('/api/reportes/dashboard')
        .set('Authorization', `Bearer ${coordinadorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('data');
    });

    test('Debe rechazar sin autenticación', async () => {
      const res = await request(app).get('/api/reportes/dashboard');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/reportes/estadisticas', () => {
    test('Debe retornar estadísticas generales', async () => {
      const res = await request(app)
        .get('/api/reportes/estadisticas')
        .set('Authorization', `Bearer ${coordinadorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totales');
      expect(res.body.data).toHaveProperty('por_estado');
      expect(res.body.data).toHaveProperty('por_tecnico');
    });
  });
});