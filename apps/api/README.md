# Smart Money Assistant API

Fastify + tRPC backend for Smart Money Assistant mobile app.

## Features

- ✅ **tRPC API** - Type-safe API with automatic client generation
- ✅ **Clerk Authentication** - JWT verification and webhook handling
- ✅ **Rate Limiting** - Global and endpoint-specific rate limits
- ✅ **BullMQ Job Queues** - Async processing for insights, notifications, emails
- ✅ **MongoDB + Mongoose** - Document database with ODM
- ✅ **Redis Caching** - Fast caching and queue backend
- ✅ **Structured Logging** - Pino logger with pretty printing in dev
- ✅ **Health Checks** - Railway-compatible health endpoint
- ✅ **Graceful Shutdown** - Proper cleanup of connections and queues
- ✅ **Bull Board** - Job queue monitoring dashboard (dev only)

## Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Redis (local or cloud)
- Clerk account (for authentication)
- Anthropic API key (for AI insights)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Copy environment variables:**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables:**
   Edit `.env` with your actual credentials:
   - `DATABASE_URL` - MongoDB connection string
   - `REDIS_URL` - Redis connection string
   - `CLERK_SECRET_KEY` - From Clerk dashboard
   - `CLERK_WEBHOOK_SECRET` - From Clerk webhook settings
   - `ANTHROPIC_API_KEY` - From Anthropic console
   - `POSTMARK_API_KEY` - From Postmark account

4. **Start development server:**
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run typecheck` - Run TypeScript type checking
- `npm run lint` - Lint code with ESLint
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report

## API Endpoints

### Health Check
```
GET /health
```
Returns server health status, version, uptime, and database connection status.

**Response:**
```json
{
  "status": "ok",
  "version": "1.0.0",
  "uptime": 3600,
  "timestamp": "2025-05-02T10:30:00.000Z",
  "db": "connected",
  "env": "development"
}
```

### tRPC API
```
POST /api/trpc/{procedure}
```
All API calls go through tRPC. See `src/router.ts` for available procedures.

### Clerk Webhook
```
POST /api/webhooks/clerk
```
Receives Clerk authentication events (user created, updated, deleted).

### Bull Board (Development Only)
```
GET /admin/queues
```
Job queue monitoring dashboard. Only available in development mode.

## Rate Limits

- **Global:** 100 requests per minute per IP
- **Insights Generation:** 20 requests per minute per IP
- **Allowlist:** `127.0.0.1` (localhost) is exempt

## Architecture

### Directory Structure
```
apps/api/
├── src/
│   ├── server.ts          # Fastify server setup
│   ├── config.ts          # Environment variable validation
│   ├── context.ts         # tRPC context creation
│   ├── router.ts          # tRPC router definition
│   ├── queues.ts          # BullMQ queue setup
│   └── webhooks/
│       └── clerk.ts       # Clerk webhook verification
├── .env.example           # Example environment variables
├── package.json
├── tsconfig.json
└── README.md
```

### Key Technologies

- **Fastify** - Fast and low overhead web framework
- **tRPC** - End-to-end typesafe APIs
- **Clerk** - Authentication and user management
- **BullMQ** - Redis-based job queue
- **Mongoose** - MongoDB ODM
- **Zod** - Schema validation
- **Pino** - Fast JSON logger

## Environment Variables

All environment variables are validated at startup using Zod. The server will fail fast if any required variables are missing or invalid.

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | MongoDB connection string | `mongodb://localhost:27017/smartmoney` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `CLERK_SECRET_KEY` | Clerk secret key for JWT verification | `sk_test_...` |
| `CLERK_WEBHOOK_SECRET` | Clerk webhook signing secret | `whsec_...` |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | `sk-ant-...` |
| `POSTMARK_API_KEY` | Postmark API key for emails | `...` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `HOST` | Server host | `0.0.0.0` |
| `LOG_LEVEL` | Pino log level | `info` |
| `CORS_ORIGIN` | Allowed CORS origins | `*` |

## Error Handling

The server implements comprehensive error handling:

- **Zod Validation Errors** → 400 Bad Request
- **tRPC Errors** → Appropriate HTTP status codes
- **MongoDB Errors** → 500 Internal Server Error (409 for duplicates)
- **Unknown Errors** → 500 Internal Server Error

All errors are logged with structured context for debugging.

## Graceful Shutdown

The server handles `SIGTERM` and `SIGINT` signals gracefully:

1. Stop accepting new requests
2. Drain BullMQ queues
3. Close database connections
4. Exit process

This ensures no data loss during deployments or restarts.

## Deployment

### Railway

1. Create new project in Railway
2. Add MongoDB and Redis services
3. Add environment variables
4. Deploy from GitHub repository
5. Configure health check endpoint: `/health`

### Environment Variables in Railway

Set all required environment variables in Railway dashboard. Use Railway's built-in MongoDB and Redis services for `DATABASE_URL` and `REDIS_URL`.

## Monitoring

- **Health Checks:** `/health` endpoint for uptime monitoring
- **Bull Board:** `/admin/queues` for job queue monitoring (dev only)
- **Structured Logs:** JSON logs in production for log aggregation
- **PostHog:** Analytics and error tracking (configured in mobile app)

## Security

- ✅ Helmet.js for security headers
- ✅ CORS configuration
- ✅ Rate limiting on all endpoints
- ✅ JWT verification for protected routes
- ✅ Webhook signature verification
- ✅ Environment variable validation
- ✅ No sensitive data in logs

## Development Tips

1. **Hot Reload:** Use `npm run dev` for automatic server restart on file changes
2. **Type Safety:** Run `npm run typecheck` before committing
3. **Bull Board:** Access job queue dashboard at `http://localhost:3000/admin/queues`
4. **Logs:** Use `pino-pretty` for readable logs in development
5. **Testing:** Write tests for all tRPC procedures

## Troubleshooting

### Server won't start

- Check all environment variables are set correctly
- Verify MongoDB and Redis are running
- Check port 3000 is not already in use

### Database connection failed

- Verify `DATABASE_URL` is correct
- Check MongoDB is running and accessible
- Check network connectivity

### Clerk webhook verification failed

- Verify `CLERK_WEBHOOK_SECRET` matches Clerk dashboard
- Check webhook payload format
- Ensure webhook endpoint is publicly accessible

## Contributing

1. Create feature branch from `main`
2. Make changes following `.cursorrules`
3. Run `npm run typecheck` and `npm run lint`
4. Write tests for new features
5. Submit pull request

## License

Proprietary - Smart Money Assistant Team

---

**Last Updated:** May 2, 2026
