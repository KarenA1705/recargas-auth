# recargas-auth

Servicio de autenticación del sistema Recargas. Maneja registro, login y validación de tokens JWT. Construido con **NestJS** siguiendo **arquitectura hexagonal** (también llamada puertos y adaptadores).

> **Prerequisito:** El repositorio `recargas-infra` debe estar corriendo antes de arrancar este servicio.

---

## 🧰 Tecnologías

| Tecnología              | Uso                                          |
|-------------------------|----------------------------------------------|
| **NestJS**              | Framework principal del servidor             |
| **TypeScript**          | Lenguaje base                                |
| **MongoDB + Mongoose**  | Base de datos para usuarios                  |
| **Redis**               | Caché de tokens (invalidación de sesiones)   |
| **JWT (JSON Web Token)**| Autenticación stateless                      |
| **Passport.js**         | Middleware de autenticación                  |
| **passport-jwt**        | Estrategia JWT para Passport                 |
| **bcrypt**              | Hasheo seguro de contraseñas                 |
| **class-validator**     | Validación de DTOs                           |
| **class-transformer**   | Transformación de objetos                    |
| **@nestjs/config**      | Manejo de variables de entorno               |
| **cache-manager**       | Abstracción de caché                         |
| **cache-manager-redis-yet** | Adaptador de Redis para cache-manager   |

---

## Arquitectura hexagonal

```
src/auth/
├── domain/                        ← Núcleo del negocio (sin frameworks)
│   ├── entities/
│   │   └── usuario.entity.ts      ← Entidad con reglas de negocio
│   └── value-objects/
│       ├── email.vo.ts            ← Value object Email (validación de dominio)
│       └── password.vo.ts         ← Value object Password
│
├── application/                   ← Casos de uso (orquesta el dominio)
│   ├── use-cases/
│   │   ├── registrar-usuario.use-case.ts
│   │   └── login.use-case.ts
│   └── dtos/
│       ├── registro.dto.ts
│       └── login.dto.ts
│
└── infrastructure/                ← Detalles técnicos (BD, HTTP, etc.)
    ├── http/
    │   └── auth.controller.ts     ← Endpoints REST
    ├── schemas/
    │   └── usuario.schema.ts      ← Schema de MongoDB (Mongoose)
    ├── repositories/
    │   └── usuario.mongo.repo.ts  ← Implementación del repositorio
    ├── guards/
    │   └── jwt.guard.ts           ← Guard de autenticación
    ├── strategies/
    │   └── jwt.strategy.ts        ← Estrategia de validación JWT
    └── auth.module.ts
```

---

## Requisitos previos

- Node.js >= 18
- npm >= 9
- `recargas-infra` corriendo (`docker-compose up -d`)
- NestJS CLI instalado globalmente:
  ```bash
  npm install -g @nestjs/cli
  ```

---

## Instalación y ejecución

### 1. Clonar e instalar dependencias

```bash
git clone <url-del-repo>
cd recargas-auth
npm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
# Servidor
PORT=3001

# MongoDB
MONGO_URI=mongodb://admin:secret123@localhost:27017/recargas-auth?authSource=admin

# JWT
JWT_SECRET=recargas-super-secret-key-2024
JWT_EXPIRES_IN=24h

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=secret123
```

### 3. Verificar que la infra está corriendo

```bash
docker ps
# Debes ver: recargas-mongo y recargas-redis en estado "running"
```

### 4. Arrancar el servidor

```bash
# Desarrollo (con hot-reload)
npm run start:dev

# Producción
npm run build
npm run start:prod
```

Cuando veas esto, el servidor está listo:

```
[NestFactory] Starting Nest application...
[NestApplication] Nest application successfully started on port 3001
```

---

## Endpoints disponibles

| Método | Ruta             | Descripción                          | Auth requerida |
|--------|------------------|--------------------------------------|----------------|
| POST   | `/auth/registro` | Crear cuenta nueva                   | No             |
| POST   | `/auth/login`    | Iniciar sesión, obtener token JWT    | No             |

### Ejemplos con curl / Postman

**Registro:**
```json
POST http://localhost:3001/auth/registro
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "MiPassword123"
}
```

**Login:**
```json
POST http://localhost:3001/auth/login
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "MiPassword123"
}

// Respuesta:
{
  "access_token": "eyJhbGciOiJIUzI1NiJ9..."
}
```
---

## 🛠️ Scripts disponibles

```bash
npm run start:dev     # Desarrollo con hot-reload
npm run start:debug   # Desarrollo con debugger
npm run build         # Compilar a JavaScript
npm run start:prod    # Producción (requiere build previo)
npm run test          # Tests unitarios
npm run test:e2e      # Tests end-to-end
npm run test:cov      # Tests con cobertura
npm run lint          # Linting con ESLint
npm run format        # Formatear código con Prettier
```

---

## 🔑 Cómo usar el token en otros servicios

El token JWT generado por este servicio puede ser validado por cualquier otro servicio que tenga el mismo `JWT_SECRET`. El token contiene:

```json
{
  "sub": "userId",
  "email": "usuario@example.com",
  "iat": 1234567890,
  "exp": 1234654290
}
```

En los otros servicios, incluye el token en cada request:
```
Authorization: Bearer <token>
```

---

## Dependencias principales

```bash
# Instalar todas las dependencias del proyecto
npm install \
  @nestjs/mongoose mongoose \
  @nestjs/jwt \
  @nestjs/passport passport passport-jwt \
  @types/passport-jwt \
  @nestjs/cache-manager cache-manager \
  cache-manager-redis-yet redis \
  @nestjs/config \
  class-validator class-transformer \
  bcrypt @types/bcrypt
```

---

##  Notas importantes

- `JWT_SECRET` debe ser el mismo en todos los servicios que validen el token.
- Las contraseñas se almacenan siempre hasheadas con `bcrypt` (nunca en texto plano).
- Redis se usa para invalidar tokens (logout). Si Redis no está disponible, el logout no funciona correctamente.