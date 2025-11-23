# 🧪 Documentación de Tests - Sistema DICRI

## Resumen

Total de tests implementados: **12 tests unitarios**

- ✅ Autenticación: 4 tests
- ✅ Expedientes: 5 tests
- ✅ Reportes: 3 tests

---

## Tests de Autenticación

### Archivo: `__tests__/auth.test.js`

#### Test 1: Login exitoso
- **Descripción**: Verifica que un usuario puede hacer login con credenciales válidas
- **Input**: `email: admin@dicri.gob.gt, password: Password123!`
- **Expected**: Status 200, token JWT, datos del usuario
- **Valida**: Autenticación correcta, generación de token

#### Test 2: Credenciales incorrectas
- **Descripción**: Verifica que se rechaza un login con password incorrecto
- **Input**: `email: admin@dicri.gob.gt, password: wrongpassword`
- **Expected**: Status 401, error de credenciales
- **Valida**: Seguridad de autenticación

#### Test 3: Email requerido
- **Descripción**: Verifica validación de campo email
- **Input**: `password: Password123!` (sin email)
- **Expected**: Status 400, error de validación
- **Valida**: Validación de campos obligatorios

#### Test 4: Password requerido
- **Descripción**: Verifica validación de campo password
- **Input**: `email: admin@dicri.gob.gt` (sin password)
- **Expected**: Status 400, error de validación
- **Valida**: Validación de campos obligatorios

---

## Tests de Expedientes

### Archivo: `__tests__/expedientes.test.js`

#### Test 1: Listar mis expedientes (técnico)
- **Descripción**: Verifica que un técnico puede ver sus propios expedientes
- **Rol**: TECNICO
- **Endpoint**: `GET /api/expedientes/mis-expedientes`
- **Expected**: Status 200, array de expedientes
- **Valida**: Autorización por rol, filtrado por técnico

#### Test 2: Rechazar sin autenticación
- **Descripción**: Verifica que no se puede acceder sin token
- **Endpoint**: `GET /api/expedientes/mis-expedientes`
- **Expected**: Status 401
- **Valida**: Middleware de autenticación

#### Test 3: Listar pendientes (coordinador)
- **Descripción**: Verifica que coordinador puede ver pendientes
- **Rol**: COORDINADOR
- **Endpoint**: `GET /api/expedientes/pendientes`
- **Expected**: Status 200, array de expedientes pendientes
- **Valida**: Permisos específicos por rol

#### Test 4: Rechazar técnico sin permisos
- **Descripción**: Verifica que técnico no puede ver pendientes
- **Rol**: TECNICO (sin permisos)
- **Endpoint**: `GET /api/expedientes/pendientes`
- **Expected**: Status 403
- **Valida**: Control de acceso por rol

#### Test 5: Validar campos al crear
- **Descripción**: Verifica validación al crear expediente
- **Endpoint**: `POST /api/expedientes`
- **Input**: `{}` (sin campos)
- **Expected**: Status 400
- **Valida**: Validación de campos requeridos

---

## Tests de Reportes

### Archivo: `__tests__/reportes.test.js`

#### Test 1: Dashboard con autenticación
- **Descripción**: Verifica que coordinador puede ver dashboard
- **Rol**: COORDINADOR
- **Endpoint**: `GET /api/reportes/dashboard`
- **Expected**: Status 200, datos del dashboard
- **Valida**: Acceso a reportes, estructura de datos

#### Test 2: Dashboard sin autenticación
- **Descripción**: Verifica que dashboard requiere autenticación
- **Endpoint**: `GET /api/reportes/dashboard`
- **Expected**: Status 401
- **Valida**: Protección de rutas

#### Test 3: Estadísticas generales
- **Descripción**: Verifica obtención de estadísticas
- **Rol**: COORDINADOR
- **Endpoint**: `GET /api/reportes/estadisticas`
- **Expected**: Status 200, datos con totales, por_estado, por_tecnico
- **Valida**: Estructura completa de estadísticas

---

## Configuración

### jest.config.js
```javascript
module.exports = {
  testEnvironment: 'node',
  coveragePathIgnorePatterns: ['/node_modules/'],
  testMatch: ['**/__tests__/**/*.test.js'],
  verbose: true,
  testTimeout: 10000,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/config/**',
  ],
};
```

### package.json (scripts)
```json
{
  "scripts": {
    "test": "jest --detectOpenHandles --forceExit",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage --detectOpenHandles --forceExit"
  }
}
```

---

## Ejecución
```bash
# Ejecutar todos los tests
npm test

# Resultado esperado:
# Test Suites: 3 passed, 3 total
# Tests:       12 passed, 12 total
# Time:        ~16s
```

---

## Cobertura

La cobertura de código incluye:
- Controllers (auth, expedientes, reportes)
- Routes (validaciones, middlewares)
- Middleware de autenticación
- Middleware de autorización por roles
---

## Tecnologías

- **Jest 29.7.0**: Framework de testing
- **Supertest 6.3.3**: HTTP assertions
- **Node.js**: Entorno de ejecución

---

**Fecha:** Noviembre 2025
**Versión:** 1.0.0