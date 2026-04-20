# AKFI Backend — Completed Walkthrough

## Build Status

| Check | Result |
|---|---|
| `npm install` | ✅ 0 vulnerabilities |
| `npx prisma generate` | ✅ Client generated (v5.22.0) |
| `npm run build` | ✅ Exit code 0 — zero TypeScript errors |

---

## Files Created (26 total)

```
akfi_backend/
├── prisma/
│   └── schema.prisma              ← User model (uuid PK, unique email)
├── src/
│   ├── config/
│   │   ├── env.ts                 ← Typed env loader, throws on missing vars
│   │   └── prisma.ts              ← Singleton PrismaClient with query logging
│   ├── controllers/
│   │   └── auth.controller.ts     ← Thin HTTP handlers, delegates to service
│   ├── middleware/
│   │   ├── auth.middleware.ts     ← JWT bearer guard, augments req.user
│   │   ├── error.middleware.ts    ← Global error handler (ApiError + P2002)
│   │   └── validate.middleware.ts ← Generic Zod validation factory
│   ├── routes/
│   │   ├── auth.routes.ts         ← POST /register  POST /login
│   │   └── index.ts               ← Root router, mounts /auth
│   ├── services/
│   │   └── auth.service.ts        ← registerUser / loginUser business logic
│   ├── utils/
│   │   ├── schemas/
│   │   │   └── auth.schema.ts     ← Zod schemas + inferred TS types
│   │   ├── ApiError.ts            ← Custom error class with statusCode
│   │   ├── ApiResponse.ts         ← Typed success envelope
│   │   ├── bcrypt.ts              ← hashPassword / comparePassword
│   │   └── jwt.ts                 ← signToken / verifyToken
│   ├── app.ts                     ← Express factory (middleware, routes, errors)
│   └── server.ts                  ← Entry point + graceful shutdown
├── .env                           ← Fill in DB URL + JWT_SECRET
├── .env.example                   ← Safe template for git
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## Request Lifecycle

```
HTTP Request
    │
    ▼
express.json()          → parses body, 10kb cap
security headers        → X-Frame-Options, XSS-Protection, etc.
    │
    ▼
POST /api/v1/auth/register
    │
    ├── validate(registerSchema)   → Zod parse, 422 on failure
    │
    ├── register() controller      → calls authService.registerUser()
    │       │
    │       ├── prisma.user.findUnique()  → 409 if email exists
    │       ├── hashPassword()            → bcrypt, 12 rounds
    │       └── prisma.user.create()      → select { id,name,email,createdAt }
    │                                       (password field excluded)
    │
    └── res.status(201).json(ApiResponse(...))

Errors bubble via next(err) → errorHandler middleware
```

---

## Security Measures Implemented

| Concern | Implementation |
|---|---|
| Password storage | bcryptjs, 12 salt rounds |
| Password exposure | Explicit Prisma `select` — never returned |
| User enumeration | Generic `"Invalid email or password"` for both bad email & bad password |
| Token verification | jsonwebtoken with separate expired vs. invalid handling |
| Input validation | Zod — validates types, length, email format, password complexity |
| Request size | Body capped at 10kb |
| Stack traces | Hidden in `NODE_ENV=production` |
| Env secrets | `requireEnv()` throws at startup if `JWT_SECRET` or `DATABASE_URL` missing |

---

## How to Run

### 1. Fill in `.env`

```bash
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/akfi_db?schema=public"
JWT_SECRET="<run: node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\">"
```

### 2. Create the database & run migration

```bash
npx prisma migrate dev --name init
```

### 3. Start dev server

```bash
npm run dev
# 🚀 Server running on http://localhost:3000
```

### 4. Test with curl or Postman

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"Password1"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"Password1"}'

# Health check
curl http://localhost:3000/health
```

---

## Adding Protected Routes

```typescript
import { authMiddleware } from '../middleware/auth.middleware';

// req.user = { userId: string, email: string }
router.get('/profile', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});
```
