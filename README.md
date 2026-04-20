# AKFI Backend API

Production-ready REST API built with **Node.js**, **Express**, **TypeScript**, **PostgreSQL**, and **Prisma ORM**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express 4 |
| Language | TypeScript 5 (strict) |
| Database | PostgreSQL |
| ORM | Prisma 5 |
| Auth | JWT (jsonwebtoken) |
| Hashing | bcryptjs (12 rounds) |
| Validation | Zod |
| Dev Server | ts-node-dev |

---

## Project Structure

```
akfi_backend/
├── prisma/
│   └── schema.prisma          # Database schema (User model)
├── src/
│   ├── config/
│   │   ├── env.ts             # Typed environment variables
│   │   └── prisma.ts          # Singleton Prisma client
│   ├── controllers/
│   │   └── auth.controller.ts # HTTP request handlers
│   ├── middleware/
│   │   ├── auth.middleware.ts  # JWT bearer guard
│   │   ├── error.middleware.ts # Global error handler
│   │   └── validate.middleware.ts # Zod validation factory
│   ├── routes/
│   │   ├── auth.routes.ts     # POST /auth/register, /auth/login
│   │   └── index.ts           # Root router
│   ├── services/
│   │   └── auth.service.ts    # Business logic (register, login)
│   ├── utils/
│   │   ├── schemas/
│   │   │   └── auth.schema.ts # Zod schemas + inferred types
│   │   ├── ApiError.ts        # Custom error class
│   │   ├── ApiResponse.ts     # Typed response wrapper
│   │   ├── bcrypt.ts          # hashPassword / comparePassword
│   │   └── jwt.ts             # signToken / verifyToken
│   ├── app.ts                 # Express app factory
│   └── server.ts              # Entry point + graceful shutdown
├── .env                       # ← Fill in your credentials
├── .env.example               # Template
├── .gitignore
├── package.json
└── tsconfig.json
```

---

## Quick Start

### 1. Prerequisites
- Node.js ≥ 20
- PostgreSQL running locally (or a cloud instance)

### 2. Configure environment

```bash
# Edit .env and set your real values
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/akfi_db?schema=public"
JWT_SECRET="your-strong-random-secret"
```

Generate a secure JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Run database migration

```bash
npx prisma migrate dev --name init
```

### 4. Start development server

```bash
npm run dev
```

Server starts at **http://localhost:3000**

---

## API Endpoints

### Base URL: `http://localhost:3000/api/v1`

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | /health | Health check | Public |
| POST | /api/v1/auth/register | Register new user | Public |
| POST | /api/v1/auth/login | Login + receive JWT | Public |

---

### POST `/api/v1/auth/register`

**Request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password1"
}
```

**Password rules:** min 8 chars, at least 1 uppercase, 1 lowercase, 1 number.

**Success response `201`:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

**Error `409` — email already in use:**
```json
{
  "success": false,
  "message": "An account with this email already exists"
}
```

---

### POST `/api/v1/auth/login`

**Request body:**
```json
{
  "email": "john@example.com",
  "password": "Password1"
}
```

**Success response `200`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT>",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  }
}
```

**Error `401` — wrong credentials:**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

## Using the JWT on Protected Routes

```http
Authorization: Bearer <token>
```

Import `authMiddleware` on any route that requires authentication:
```typescript
import { authMiddleware } from '../middleware/auth.middleware';
router.get('/profile', authMiddleware, getProfile);
```

The decoded payload is available as `req.user` (`{ userId, email }`).

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript → `dist/` |
| `npm start` | Run compiled production build |
| `npm run prisma:migrate` | Run Prisma migrations |
| `npm run prisma:studio` | Open Prisma Studio |

---

## Security Notes

- Passwords are **never returned** in any API response (explicit Prisma `select`)
- Generic `"Invalid email or password"` message on login — prevents user enumeration
- JWT secret is loaded exclusively from `.env`
- Body payload limit capped at `10kb`
- Security headers set on every response (`X-Content-Type-Options`, `X-Frame-Options`, etc.)
- Stack traces are hidden in `NODE_ENV=production`
