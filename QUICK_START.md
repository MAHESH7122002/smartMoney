# Smart Money Assistant - Quick Start Guide

## ✅ Status: Ready to Develop

All configuration issues have been resolved. The monorepo is now fully functional.

## 🚀 Start Development

### Option 1: Using Make (Recommended)
```bash
# Start all services
make dev

# Start individual services
make dev-api      # Backend API (Node.js + Fastify)
make dev-mobile   # Mobile app (React Native + Expo)

# Other commands
make build        # Build all packages
make test         # Run all tests
make lint         # Lint all code
make type-check   # TypeScript type checking
make clean        # Clean build artifacts
```

### Option 2: Using pnpm Directly
```bash
# Start all services
pnpm dev

# Start individual services
pnpm --filter api dev
pnpm --filter mobile dev

# Build all
pnpm build

# Type check
pnpm type-check
```

### Option 3: Using Turbo Directly
```bash
# Start all services
turbo run dev

# Start specific package
turbo run dev --filter api

# Dry run (see what will execute)
turbo run dev --dry-run
```

## 📋 Project Structure

```
smartMoneyAssistant/
├── apps/
│   ├── api/              # Node.js + Fastify + tRPC backend
│   ├── mobile/           # React Native + Expo mobile app
│   └── insights-service/ # Python FastAPI microservice
├── packages/
│   ├── shared-types/     # TypeScript types + Zod schemas
│   ├── db/               # Mongoose models + Redis client
│   └── sms-regex/        # Indian bank SMS patterns
├── .cursorrules          # Project coding standards
├── turbo.json            # Turborepo configuration (Turbo 2.x)
├── Makefile              # Development commands
└── docker-compose.yml    # MongoDB + Redis services
```

## 🐳 Docker Services

```bash
# Start MongoDB + Redis
make docker-up

# Stop services
make docker-down
```

## 🔧 Configuration

### Environment Variables
```bash
# Copy example to .env
cp .env.example .env

# Edit with your credentials
# - DATABASE_URL (MongoDB)
# - REDIS_URL
# - CLERK_SECRET_KEY
# - CLAUDE_API_KEY
# - Firebase credentials
# - etc.
```

## 📦 Packages Overview

| Package | Purpose | Dev Command |
|---------|---------|-------------|
| `@sma/shared-types` | TypeScript types + Zod schemas | `tsc --watch` |
| `@sma/db` | Mongoose models + Redis client | `tsc --watch` |
| `@sma/sms-regex` | Indian bank SMS patterns | `tsc --watch` |
| `api` | Backend API (Fastify + tRPC) | `tsx watch src/server.ts` |
| `mobile` | Mobile app (React Native + Expo) | `expo start` |

## ✨ Key Features

- ✅ **Turborepo 2.x** - Fast, incremental builds
- ✅ **pnpm Workspaces** - Efficient dependency management
- ✅ **TypeScript** - Strict mode, no `any` types
- ✅ **Monorepo** - Shared types across all services
- ✅ **Docker** - MongoDB + Redis ready
- ✅ **Makefile** - Simple commands for common tasks

## 🔍 Verify Setup

Run these commands to verify everything works:

```bash
# Check Turbo configuration
pnpm dev --dry-run

# Type check all packages
pnpm type-check

# Build all packages
pnpm build

# List all tasks
turbo run dev --help
```

## 📝 Coding Standards

All code must follow `.cursorrules`:
- Types in `@sma/shared-types`
- tRPC for all API communication
- Integer paise for currency (1 INR = 100 paise)
- `.lean()` for MongoDB reads
- Zod validation for all inputs
- No `any` types - use `unknown`

## 🆘 Troubleshooting

### "turbo not found"
```bash
# Turbo is installed locally
pnpm dev  # Use this instead of turbo run dev
```

### "missing tasks in project"
```bash
# All packages now have dev scripts
# Verify with:
pnpm dev --dry-run
```

### TypeScript errors
```bash
# Check all packages
pnpm type-check

# All types are in @sma/shared-types
```

### Port conflicts
- API: 3000
- Mobile: 8083 (Expo)
- Insights Service: 8000
- MongoDB: 27017
- Redis: 6379

## 📚 Next Steps

1. **Install dependencies** (if needed):
   ```bash
   pnpm install
   ```

2. **Start Docker services**:
   ```bash
   make docker-up
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

4. **Start development**:
   ```bash
   make dev
   ```

5. **Open in browser/app**:
   - API: http://localhost:3000/health
   - Mobile: Expo app (follow terminal instructions)

---

**Status**: ✅ Ready for development
**Turbo Version**: 2.9.7
**Node Version**: 20+
**pnpm Version**: 8+
