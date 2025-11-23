// =============================================
// Tests de Expedientes
// =============================================

const request = require('supertest');
const app = require('../src/server');

describe('Expedientes', () => {
  let tecnicoToken;
  let coordinadorToken;

  // Obtener tokens antes de los tests
  beforeAll(async () => {
    // Token de técnico
    const resTecnico = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vania.esqui@dicri.gob.gt',
        password: 'Password123!',
      });
    tecnicoToken = resTecnico.body.token;

    // Token de coordinador
    const resCoord = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'fernando.coord@dicri.gob.gt',
        password: 'Password123!',
      });
    coordinadorToken = resCoord.body.token;
  });

  describe('GET /api/expedientes/mis-expedientes', () => {
    test('Debe listar expedientes del técnico autenticado', async () => {
      const res = await request(app)
        .get('/api/expedientes/mis-expedientes')
        .set('Authorization', `Bearer ${tecnicoToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('Debe rechazar petición sin autenticación', async () => {
      const res = await request(app).get('/api/expedientes/mis-expedientes');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/expedientes/pendientes', () => {
    test('Debe listar expedientes pendientes para coordinador', async () => {
      const res = await request(app)
        .get('/api/expedientes/pendientes')
        .set('Authorization', `Bearer ${coordinadorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('Debe rechazar acceso a técnico (sin permisos)', async () => {
      const res = await request(app)
        .get('/api/expedientes/pendientes')
        .set('Authorization', `Bearer ${tecnicoToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('POST /api/expedientes', () => {
    test('Debe validar campos requeridos', async () => {
      const res = await request(app)
        .post('/api/expedientes')
        .set('Authorization', `Bearer ${tecnicoToken}`)
        .send({});

      expect(res.statusCode).toBe(400);
    });
  });
});