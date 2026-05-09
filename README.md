# Smart Money Assistant

AI-powered personal finance management app for Indian users.

## Tech Stack

### Mobile App
- React Native 0.73
- Expo SDK 50
- TypeScript 5.x
- Zustand (state management)
- NativeWind (Tailwind CSS)
- React Native Paper (UI components)
- Victory Native (charts)

### Backend API
- Node.js 20
- Fastify 4
- tRPC v11
- BullMQ (job queue)
- Clerk (authentication)

### Database & Cache
- MongoDB Atlas (mongoose)
- Redis (ioredis)

### AI Services
- Claude API (claude-sonnet-4-20250514)
- Python FastAPI microservice (spaCy, fastText)

### Infrastructure
- Railway (Phase 1 deployment)
- Firebase Cloud Messaging (push notifications)
- PostHog (analytics)

## Project Structure

```
smartMoneyAssistant/
├── apps/
│   ├── mobile/          # React Native Expo app
│   ├── api/             # Node.js Fastify + tRPC server
│   └── insights-service/ # Python FastAPI microservice
├── packages/
│   ├── shared-types/    # Shared TypeScript types & Zod schemas
│   ├── db/              # Mongoose models + Redis client
│   └── sms-regex/       # Indian bank SMS regex patterns
├── .cursorrules         # Project coding standards
├── turbo.json           # Turborepo configuration
└── Makefile             # Development commands
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Python 3.11+
- Docker & Docker Compose

### Installation

```bash
# Install dependencies
make install

# Start Docker services (MongoDB, Redis)
make docker-up

# Copy environment variables
cp .env.example .env
# Edit .env with your credentials

# Start all services in development mode
make dev
```

### Development Commands

```bash
make dev          # Start all services
make build        # Build all packages
make test         # Run all tests
make lint         # Lint all code
make type-check   # TypeScript type checking
make clean        # Clean build artifacts
```

### Individual Services

```bash
make dev-api       # Start backend API only
make dev-mobile    # Start mobile app only
make dev-insights  # Start insights service only
```

## Environment Variables

See `.env.example` for all required environment variables.

Key variables:
- `DATABASE_URL` - MongoDB connection string
- `REDIS_URL` - Redis connection string
- `CLERK_SECRET_KEY` - Clerk authentication
- `CLAUDE_API_KEY` - Claude AI API key
- `FIREBASE_*` - Firebase Cloud Messaging credentials

## Architecture Principles

### Type Safety
- All types defined in `@sma/shared-types`
- No `any` types - use `unknown` with type guards
- Explicit return types for async functions

### API Communication
- tRPC only - no REST endpoints
- All procedures organized by domain
- Zod validation on all inputs

### Currency Handling
- All amounts stored as integer paise (1 INR = 100 paise)
- Use `rupeesToPaise()` and `paiseToRupees()` utilities
- Display with `Intl.NumberFormat` for INR locale

### Database Queries
- Use `.lean()` for all read operations
- Index frequently queried fields
- No N+1 queries

### Job Queue
- All BullMQ jobs have `retry: 3` and exponential backoff
- Idempotent job handlers

### AI Usage
- Claude API calls batched (min 10 transactions)
- Cache responses in Redis (7-day TTL)
- Rate limit: 10 requests/minute

## Testing

```bash
# Run all tests
make test

# Run tests with coverage
make test-coverage

# Backend tests (Jest)
pnpm --filter api test

# Mobile E2E tests (Detox)
pnpm --filter mobile test:e2e
```

## Deployment

### Railway (Phase 1)

```bash
# Deploy backend
railway up --service api

# Deploy insights service
railway up --service insights-service
```

## Contributing

1. Follow `.cursorrules` coding standards
2. Use conventional commits: `feat:`, `fix:`, `chore:`
3. All tests must pass
4. Code review required

## License

Private - All rights reserved
