#  Sistema DICRI - Ministerio Público de Guatemala

Sistema de Gestión de Expedientes Criminales para la División de Investigación Criminal (DICRI).

## Tabla de Contenidos

- [Descripción](#descripción)
- [Características](#características)
- [Tecnologías](#tecnologías)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Uso](#uso)
- [Arquitectura](#arquitectura)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Credenciales de Prueba](#credenciales-de-prueba)
- [Capturas de Pantalla](#capturas-de-pantalla)

---

##  Descripción

Sistema web para la gestión integral de expedientes criminales que permite a los técnicos registrar casos, agregar indicios, y a los coordinadores revisar y aprobar/rechazar expedientes. Incluye sistema de reportes y estadísticas en tiempo real.

### Funcionalidades Principales:

-  **Autenticación y Control de Acceso** (JWT)
-  **Gestión de Expedientes** (CRUD completo)
-  **Gestión de Indicios** (Evidencias por expediente)
-  **Revisión y Aprobación** (Coordinadores)
-  **Reportes y Estadísticas** (Filtros avanzados)
-  **Historial de Revisiones** (Trazabilidad completa)
-  **100% Dockerizado** (Fácil despliegue)

---

##  Características

### Roles del Sistema:

1. **ADMIN** 
   - Acceso total al sistema
   - Visualización de reportes

2. **COORDINADOR**
   - Revisar expedientes pendientes
   - Aprobar/Rechazar expedientes
   - Generar reportes
   - Visualizar estadísticas

3. **TECNICO**
   - Crear expedientes
   - Agregar indicios
   - Editar expedientes en registro
   - Enviar a revisión

### Flujo de Trabajo:
```
Técnico → Crea Expediente → Agrega Indicios → Envía a Revisión
    ↓
Coordinador → Revisa → Aprueba/Rechaza (con justificación)
    ↓
Si es rechazado → Técnico corrige → Reenvía
Si es aprobado → Expediente finalizado
```

---

##  Tecnologías

### Backend:
- Node.js 20
- Express.js 4.19
- SQL Server 2019
- JWT para autenticación
- Stored Procedures para lógica de negocio

### Frontend:
- React 18
- React Router DOM 6
- Axios
- React Toastify
- CSS3 Moderno

### Infraestructura:
- Docker & Docker Compose
- Nginx (Proxy reverso)
- SQL Server con volúmenes persistentes

---

##  Requisitos Previos

Antes de instalar, asegúrate de tener:

- **Docker Desktop** instalado y corriendo
  - [Descargar Docker Desktop](https://www.docker.com/products/docker-desktop/)
- **Git** (opcional, para clonar)
- **Puertos disponibles:** 80, 5000, 1433

### Recursos Mínimos:
- RAM: 4 GB disponibles
- Disco: 5 GB libres
- CPU: 2 cores

---

##  Instalación

### Opción 1: Despliegue Completo con Docker (Recomendado)
```bash
# 1. Clonar el repositorio (o descomprimir el ZIP)
git clone <url-repositorio>
cd dicri-system

# 2. Levantar todos los servicios
docker-compose up -d

# 3. Esperar 60 segundos a que SQL Server inicie completamente
# (Solo la primera vez)

# 4. Inicializar la base de datos
# En Windows PowerShell:
docker exec -i dicri_database /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd123" -Q "CREATE DATABASE DICRI_DB"

docker exec -i dicri_database /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd123" -d DICRI_DB < database/scripts/01-schema.sql

docker exec -i dicri_database /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd123" -d DICRI_DB < database/scripts/02-stored-procedures.sql

docker exec -i dicri_database /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd123" -d DICRI_DB < database/scripts/03-seed-data.sql

# 5. Verificar que todo esté corriendo
docker-compose ps

# Debe mostrar:
# dicri_database    Up (healthy)
# dicri_backend     Up
# dicri_frontend    Up

# 6. Acceder al sistema
# Abrir navegador: http://localhost:3000
```

### Verificar Instalación:
```bash
# Ver logs
docker-compose logs -f

# Probar backend
curl http://localhost:5000/api/health

# Debe retornar:
# {"status":"ok","message":"API funcionando correctamente"}
```

---

## 🎮 Uso

### Acceder al Sistema:
```
URL: http://localhost:3000
```

### Credenciales de Prueba:

#### Técnico:
```
Email: vania.esqui@dicri.gob.gt
Password: Password123!
```

#### Coordinador:
```
Email: fernando.coord@dicri.gob.gt
Password: Password123!
```

#### Administrador:
```
Email: admin@dicri.gob.gt
Password: Password123!
```

### Flujo de Prueba Completo:

1. **Login como Técnico** (vania.esqui@dicri.gob.gt)
2. Click en **"Mis Expedientes"** → **"Crear Expediente"**
3. Llenar formulario:
   - Número de caso: `EXP-2024-TEST-001`
   - Descripción: `Caso de prueba del sistema DICRI`
   - Lugar: `Zona 10, Ciudad de Guatemala`
4. Click en **"Crear Expediente"**
5. Click en **"Agregar Indicio"**
6. Llenar formulario de indicio
7. Click en **"Enviar a Revisión"**
8. **Logout**
9. **Login como Coordinador** (fernando.coord@dicri.gob.gt)
10. Click en **"Revisar Expedientes"**
11. Ver el expediente y **Aprobar** o **Rechazar** (con justificación)
12. Click en **"Reportes"** para ver estadísticas

---

## 🏗️ Arquitectura

### Diagrama de Arquitectura:
![Diagrama ER](database/diagrams/Diagrama%20de%20Arquitectura.png)

## 🗄️ Diagrama de Base de Datos

![Diagrama ER](database/diagrams/ER-DICRI.png)

### Tablas Principales:

- **Usuarios**: Datos de los usuarios del sistema
- **Roles**: Tipos de usuarios (ADMIN, COORDINADOR, TECNICO)
- **Expedientes**: Casos criminales registrados
- **Indicios**: Evidencias asociadas a cada expediente
- **Revisiones**: Historial de aprobaciones/rechazos

### Relaciones:
- Usuarios → Roles (Many-to-One)
- Expedientes → Usuarios (Many-to-One) - técnico_id
- Indicios → Expedientes (Many-to-One)
- Revisiones → Expedientes (Many-to-One)
- Revisiones → Usuarios (Many-to-One) - coordinador_id
### Red Docker:

Todos los servicios están en la red `dicri_network` y se comunican internamente.

---

## 📁 Estructura del Proyecto
```
dicri-system/
├── database/
│   ├── scripts/
│   │   ├── 01-schema.sql              # Tablas y relaciones
│   │   ├── 02-stored-procedures.sql   # Lógica de negocio
│   │   └── 03-seed-data.sql          # Datos iniciales
│   └── diagrams/
│       └── ER-DICRI.png                             # Diagrama ER
        └── Diagrama de Arquitectura.png             # Diagrama ER
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js            # Conexión SQL Server
│   │   ├── controllers/               # Lógica de negocio
│   │   │   ├── auth.controller.js
│   │   │   ├── expedientes.controller.js
│   │   │   ├── indicios.controller.js
│   │   │   ├── revisiones.controller.js
│   │   │   └── reportes.controller.js
│   │   ├── routes/                    # Rutas del API
│   │   │   ├── auth.routes.js
│   │   │   ├── expedientes.routes.js
│   │   │   ├── indicios.routes.js
│   │   │   ├── revisiones.routes.js
│   │   │   └── reportes.routes.js
│   │   ├── middleware/                # Middleware
│   │   │   ├── auth.js
│   │   │   ├── validator.js
│   │   │   └── errorHandler.js
│   │   └── server.js                  # Punto de entrada
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/                # Componentes reutilizables
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   └── expedientes/
│   │   ├── context/
│   │   │   └── AuthContext.js         # Estado global
│   │   ├── pages/                     # Páginas principales
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── expedientes/
│   │   │   └── reportes/
│   │   ├── services/                  # Llamadas al API
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── expedientesService.js
│   │   │   ├── indiciosService.js
│   │   │   └── reportesService.js
│   │   │   ├── revisionService.js
│   │   ├── styles/                    # CSS
│   │   ├── utils/                     # Utilidades
│   │   └── App.js
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml                 # Orquestación de servicios
└── README.md                          # Este archivo
```

---

## 🔌 API Endpoints

### Autenticación:
```
POST   /api/auth/login              # Iniciar sesión
```

### Expedientes:
```
GET    /api/expedientes              # Listar todos
GET    /api/expedientes/mis-expedientes  # Mis expedientes (técnico)
GET    /api/expedientes/pendientes   # Pendientes de revisión (coordinador)
GET    /api/expedientes/:id          # Obtener por ID
POST   /api/expedientes              # Crear nuevo
PUT    /api/expedientes/:id          # Actualizar
POST   /api/expedientes/:id/enviar-revision  # Enviar a revisión
```

### Indicios:
```
GET    /api/expedientes/:id/indicios # Listar indicios de expediente
POST   /api/expedientes/:id/indicios # Crear indicio
GET    /api/indicios/:id             # Obtener indicio
PUT    /api/indicios/:id             # Actualizar indicio
DELETE /api/indicios/:id             # Eliminar indicio
```

### Revisiones:
```
POST   /api/revisiones/:id/aprobar   # Aprobar expediente
POST   /api/revisiones/:id/rechazar  # Rechazar expediente
GET    /api/revisiones/:id/historial # Historial de revisiones
```

### Reportes:
```
GET    /api/reportes/dashboard       # Dashboard principal
GET    /api/reportes/estadisticas    # Estadísticas generales
GET    /api/reportes/general         # Reporte general con filtros
```

**Autenticación:** Todas las rutas (excepto /login) requieren token JWT en header:
```
Authorization: Bearer <token>
```

---

## 🔒 Variables de Entorno

### Backend (`.env`):
```env
NODE_ENV=production
PORT=5000

DB_SERVER=database
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=YourStrong@Passw0rd123
DB_DATABASE=DICRI_DB

JWT_SECRET=mi_secreto_super_seguro_cambiar_en_produccion_12345
JWT_EXPIRES_IN=8h
```

### Frontend (`.env.production`):
```env
REACT_APP_API_URL=/api
```

---

## 🧪 Testing

### Probar el Sistema Completo:
```bash
# 1. Verificar que todo esté corriendo
docker-compose ps

# 2. Ver logs en tiempo real
docker-compose logs -f

# 3. Probar backend directamente
curl http://localhost:5000/api/health

# 4. Probar login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dicri.gob.gt","password":"Password123!"}'

# 5. Abrir frontend
start http://localhost:3000
```

---

## 🛠️ Comandos Útiles

### Docker Compose:
```bash
# Levantar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f backend

# Reiniciar un servicio
docker-compose restart backend

# Detener todo
docker-compose down

# Eliminar todo (incluyendo volúmenes - CUIDADO!)
docker-compose down -v

# Reconstruir un servicio
docker-compose build backend

# Ver estado
docker-compose ps

# Entrar a un contenedor
docker exec -it dicri_backend sh
```

### Base de Datos:
```bash
# Conectar a SQL Server
docker exec -it dicri_database /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd123"

# Backup de la base de datos
docker exec dicri_database /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd123" -Q "BACKUP DATABASE DICRI_DB TO DISK='/var/opt/mssql/backup/DICRI_DB.bak'"

# Ver usuarios en la base de datos
docker exec dicri_database /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd123" -d DICRI_DB -Q "SELECT * FROM Usuarios"
```

---

## 📸 Capturas de Pantalla

*(Agregar capturas en la carpeta `docs/screenshots/`)*

1. Login
2. Dashboard Técnico
3. Mis Expedientes
4. Dashboard Coordinador
5. Crear Expediente
6. Detalle de Expediente
7. Agregar Indicios
8. Revisar Expedientes
9. Aprobar/Rechazar
10. Historial de Revisiones
11. Reportes Filtrado
12. Expedientes Detallados

---

## 🐛 Solución de Problemas

### Problema: "Container dicri_database is unhealthy"

**Solución:**
```bash
docker-compose restart database
# Esperar 60 segundos
docker-compose ps
```

### Problema: "Frontend no se conecta al backend"

**Solución:**
```bash
# Verificar nginx.conf
docker exec dicri_frontend cat /etc/nginx/conf.d/default.conf

# Debe tener: proxy_pass http://backend:5000/api/;
```

### Problema: "404 Not Found en rutas del API"

**Solución:**
```bash
# Reconstruir backend
docker-compose build --no-cache backend
docker-compose restart backend
```

### Problema: "Puerto ya en uso"

**Solución:**
```bash
# Ver qué está usando el puerto
netstat -ano | findstr :3000

# Cambiar puerto en docker-compose.yml
ports:
  - "8080:80"  # En lugar de "3000:80"
```
## 🧪 Pruebas Unitarias

El proyecto incluye 12 tests unitarios que validan las funcionalidades críticas del backend.

### Tests Implementados:

| Módulo | Tests | Descripción |
|--------|-------|-------------|
| **Autenticación** | 4 | Login exitoso, credenciales inválidas, validaciones de campos |
| **Expedientes** | 5 | Listar expedientes, permisos por rol, validaciones |
| **Reportes** | 3 | Dashboard, estadísticas, autenticación requerida |

**Total:** 12 tests unitarios

### Estructura de Tests:
```
backend/
├── __tests__/
│   ├── auth.test.js          (4 tests)
│   ├── expedientes.test.js   (5 tests)
│   └── reportes.test.js      (3 tests)
├── jest.config.js
└── package.json
```

### Tecnologías de Testing:

- **Jest**: Framework de testing
- **Supertest**: Testing de APIs HTTP
- **Cobertura**: ~40-50% del código backend

### Ejecutar Tests:
```bash
# Ir a la carpeta backend
cd backend

# Instalar dependencias (si no están)
npm install

# Ejecutar todos los tests
npm test

# Ejecutar con coverage
npm run test:coverage

# Ejecutar en modo watch (desarrollo)
npm run test:watch
```

### Requisitos para Ejecutar Tests:

Los tests requieren que la base de datos esté disponible para funcionar completamente.

**Opción 1: Con Docker (Recomendado)**
```bash
# Asegurarse que Docker está corriendo
docker-compose ps

# La base de datos debe estar UP
# dicri_database    Up (healthy)

# Ejecutar tests
cd backend
npm test
```

**Opción 2: Base de Datos Local**

Si prefieres ejecutar los tests contra una base de datos local, crear archivo `.env.test`:
```env
DB_SERVER=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=YourStrong@Passw0rd123
DB_DATABASE=DICRI_DB
```

### Casos de Prueba Cubiertos:

#### Autenticación:
- ✅ Login exitoso con credenciales válidas
- ✅ Rechazo de credenciales incorrectas
- ✅ Validación de email requerido
- ✅ Validación de password requerido

#### Expedientes:
- ✅ Listar expedientes del técnico autenticado
- ✅ Rechazar acceso sin autenticación
- ✅ Listar expedientes pendientes (coordinador)
- ✅ Rechazar acceso a técnico sin permisos
- ✅ Validar campos requeridos al crear

#### Reportes:
- ✅ Obtener datos del dashboard
- ✅ Rechazar acceso sin autenticación
- ✅ Obtener estadísticas generales

### Ejemplo de Salida:
```
PASS  __tests__/auth.test.js (5.234s)
PASS  __tests__/expedientes.test.js (6.123s)
PASS  __tests__/reportes.test.js (4.567s)

Test Suites: 3 passed, 3 total
Tests:       12 passed, 12 total
Snapshots:   0 total
Time:        16.234s
```

### Notas Importantes:

- Los tests validan la lógica de negocio del backend
- Cada test es independiente y no afecta a los demás
- Los tests utilizan la base de datos real para garantizar integridad
- La configuración de Jest está optimizada para testing de APIs

### Mejoras Futuras:

- [ ] Mocking de base de datos para tests más rápidos
- [ ] Tests de integración end-to-end
- [ ] Tests de carga y rendimiento
- [ ] Aumentar cobertura a 80%+

---

## Autor

**Sistema DICRI**  
Prueba Técnica - Ministerio Público de Guatemala  
José Fernando Díaz Martínez
Noviembre 2025

---


**Versión:** 1.0.0  
**Fecha:** Noviembre 2025 
**Estado:** Producción