// =============================================
// Tests de Autenticación
// =============================================

const request = require('supertest');
const app = require('../src/server');

describe('Autenticación', () => {
  describe('POST /api/auth/login', () => {
    test('Debe hacer login exitoso con credenciales válidas', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@dicri.gob.gt',
          password: 'Password123!',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('token');
      expect(res.body.data).toHaveProperty('usuario');
    });

    test('Debe rechazar credenciales incorrectas', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@dicri.gob.gt',
          password: 'wrongpassword',
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('Debe validar email requerido', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          password: 'Password123!',
        });

      expect(res.statusCode).toBe(400);
    });

    test('Debe validar password requerido', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@dicri.gob.gt',
        });

      expect(res.statusCode).toBe(400);
    });
  });
});