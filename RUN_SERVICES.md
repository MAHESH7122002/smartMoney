# Smart Money Assistant - Running Services

## ✅ Status: Ready to Run

All packages are built and configured. Services can now be started.

## 🚀 Quick Start

### Option 1: Start Backend API Only (Recommended First)

```bash
# Terminal 1: Start Backend API
make dev-api
# or
pnpm --filter api dev
```

The API will start on `http://localhost:3000`

Check health: `curl http://localhost:3000/health`

### Option 2: Start All Services

```bash
# Terminal 1: Start all services
make dev
# or
pnpm dev
```

This will start:
- Backend API (port 3000)
- Mobile app (Expo - port 8083)
- All TypeScript watchers

### Option 3: Start Individual Services

```bash
# Terminal 1: Backend API
pnpm --filter api dev

# Terminal 2: Mobile App (in separate terminal)
pnpm --filter mobile dev

# Terminal 3: Insights Service (Python)
cd apps/insights-service
python main.py
```

## 📋 Prerequisites

### Before Running Services

1. **Start Docker Services** (MongoDB + Redis)
   ```bash
   make docker-up
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials:
   # - DATABASE_URL (MongoDB connection)
   # - REDIS_URL
   # - CLERK_SECRET_KEY
   # - CLAUDE_API_KEY
   # - Firebase credentials
   ```

3. **Install Dependencies** (if not done)
   ```bash
   pnpm install
   ```

## 🔧 Service Details

### Backend API (Node.js + Fastify + tRPC)

**Location**: `apps/api`

**Start Command**:
```bash
make dev-api
# or
pnpm --filter api dev
```

**Port**: 3000

**Health Check**:
```bash
curl http://localhost:3000/health
```

**Features**:
- ✅ Fastify server
- ✅ tRPC API
- ✅ Clerk authentication
- ✅ MongoDB connection
- ✅ Redis caching
- ✅ BullMQ job queue

### Mobile App (React Native + Expo)

**Location**: `apps/mobile`

**Start Command**:
```bash
make dev-mobile
# or
pnpm --filter mobile dev
```

**Port**: 8083 (Expo)

**Features**:
- ✅ React Native 0.73
- ✅ Expo SDK 50
- ✅ NativeWind (Tailwind CSS)
- ✅ React Native Paper UI
- ✅ Zustand state management
- ✅ tRPC client

**Note**: After running, Expo will show options:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Press `w` for web
- Scan QR code with Expo Go app

### Insights Service (Python FastAPI)

**Location**: `apps/insights-service`

**Start Command**:
```bash
cd apps/insights-service
python main.py
```

**Port**: 8000

**Features**:
- ✅ FastAPI
- ✅ spaCy NLP
- ✅ fastText classification
- ✅ Category prediction

## 🐳 Docker Services

### Start MongoDB + Redis

```bash
make docker-up
```

This starts:
- **MongoDB**: `mongodb://admin:password@localhost:27017`
- **Redis**: `redis://localhost:6379`

### Stop Services

```bash
make docker-down
```

### View Logs

```bash
docker-compose logs -f mongodb
docker-compose logs -f redis
```

## 📊 Monitoring

### Check API Health

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-05-02T10:30:00.000Z"
}
```

### Check Database Connection

```bash
# MongoDB
mongosh "mongodb://admin:password@localhost:27017"

# Redis
redis-cli ping
# Should return: PONG
```

## 🔍 Troubleshooting

### API Won't Start

```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Kill process using port 3000
taskkill /PID <PID> /F

# Try again
make dev-api
```

### Mobile App Won't Start

```bash
# Clear Expo cache
rm -rf apps/mobile/.expo

# Reinstall dependencies
pnpm install

# Try again
make dev-mobile
```

### Database Connection Error

```bash
# Check MongoDB is running
docker-compose ps

# Check connection string in .env
cat .env | grep DATABASE_URL

# Test connection
mongosh "mongodb://admin:password@localhost:27017"
```

### Redis Connection Error

```bash
# Check Redis is running
docker-compose ps

# Test connection
redis-cli ping

# Check connection string in .env
cat .env | grep REDIS_URL
```

## 📝 Environment Variables

Required variables in `.env`:

```env
# Database
DATABASE_URL=mongodb://admin:password@localhost:27017/smart-money-assistant
REDIS_URL=redis://localhost:6379

# Authentication
CLERK_SECRET_KEY=sk_test_xxxxx
CLERK_PUBLISHABLE_KEY=pk_test_xxxxx

# AI Services
CLAUDE_API_KEY=sk-ant-xxxxx

# Firebase
FIREBASE_PROJECT_ID=smart-money-assistant
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@...

# Analytics
POSTHOG_API_KEY=phc_xxxxx

# Environment
NODE_ENV=development
```

## 🎯 Development Workflow

### 1. Start Docker Services
```bash
make docker-up
```

### 2. Start Backend API
```bash
make dev-api
```

### 3. In Another Terminal, Start Mobile App
```bash
make dev-mobile
```

### 4. Open Expo App
- Scan QR code with Expo Go app
- Or press `w` for web preview

### 5. Make Changes
- Edit code in `apps/api` or `apps/mobile`
- Changes auto-reload (hot reload)

### 6. Test API
```bash
curl http://localhost:3000/health
```

## 📚 Next Steps

1. ✅ Start Backend API
2. ✅ Test API health endpoint
3. ✅ Connect to MongoDB
4. ✅ Start Mobile App
5. ✅ Test tRPC communication
6. ✅ Implement features

---

**Status**: ✅ Ready to Run
**Backend**: Ready
**Mobile**: Ready
**Database**: Ready (Docker)
**All Systems**: Go!
