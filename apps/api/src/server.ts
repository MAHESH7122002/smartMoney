import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import compress from '@fastify/compress';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { ZodError } from 'zod';
import { TRPCError } from '@trpc/server';
import mongoose from 'mongoose';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { FastifyAdapter } from '@bull-board/fastify';

import { env, APP_VERSION, RATE_LIMITS } from './config';
import { appRouter } from './trpc/router';
import { createContext } from './trpc/context';
import { insightQueue, notificationQueue } from './queues';
import { verifyClerkWebhook } from './webhooks/clerk';

/**
 * Create and configure Fastify server instance.
 */
async function createServer() {
  const server = Fastify({
    logger: env.NODE_ENV === 'development' 
      ? {
          transport: {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'HH:MM:ss Z',
              ignore: 'pid,hostname',
            },
          },
          level: env.LOG_LEVEL,
        }
      : {
          level: env.LOG_LEVEL,
        },
    requestIdLogLabel: 'reqId',
    disableRequestLogging: false,
    trustProxy: true,
  });

  // ─── Database Connection ─────────────────────────────────────────────────

  let isDbConnected = false;

  try {
    await mongoose.connect(env.DATABASE_URL, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    isDbConnected = true;
    server.log.info('✅ MongoDB connected');
  } catch (error) {
    server.log.error({ error }, '❌ MongoDB connection failed');
    // Don't exit - let health check report unhealthy state
  }

  // ─── Plugins Registration ────────────────────────────────────────────────

  // Security headers
  await server.register(helmet, {
    contentSecurityPolicy: env.NODE_ENV === 'production',
    crossOriginEmbedderPolicy: false,
  });

  // CORS
  await server.register(cors, {
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // Compression
  await server.register(compress, {
    global: true,
    threshold: 1024,
  });

  // Global rate limiting
  await server.register(rateLimit, {
    max: RATE_LIMITS.global.max,
    timeWindow: RATE_LIMITS.global.timeWindow,
    cache: 10000,
    allowList: ['127.0.0.1'],
    redis: env.REDIS_URL,
    nameSpace: 'smartmoney:ratelimit:',
    continueExceeding: true,
    skipOnError: true,
  });

  // ─── Bull Board (Job Queue Dashboard) ───────────────────────────────────

  if (env.NODE_ENV === 'development') {
    const serverAdapter = new FastifyAdapter();
    createBullBoard({
      queues: [
        new BullMQAdapter(insightQueue),
        new BullMQAdapter(notificationQueue),
      ],
      serverAdapter,
    });
    serverAdapter.setBasePath('/admin/queues');
    await server.register(serverAdapter.registerPlugin(), {
      prefix: '/admin/queues',
    });
    server.log.info('📊 Bull Board available at /admin/queues');
  }

  // ─── Health Check Route ──────────────────────────────────────────────────

  server.get('/health', async (request, reply) => {
    const uptime = process.uptime();
    const dbStatus = isDbConnected && mongoose.connection.readyState === 1 
      ? 'connected' 
      : 'disconnected';

    const health = {
      status: dbStatus === 'connected' ? 'ok' : 'degraded',
      version: APP_VERSION,
      uptime: Math.floor(uptime),
      timestamp: new Date().toISOString(),
      db: dbStatus,
      env: env.NODE_ENV,
    };

    const statusCode = health.status === 'ok' ? 200 : 503;
    return reply.code(statusCode).send(health);
  });

  // ─── tRPC Integration ────────────────────────────────────────────────────

  await server.register(fastifyTRPCPlugin, {
    prefix: '/api/trpc',
    trpcOptions: {
      router: appRouter,
      createContext,
      onError({ path, error, type, ctx }) {
        server.log.error({
          path,
          type,
          error: {
            message: error.message,
            code: error.code,
            cause: error.cause,
          },
          userId: ctx?.userId,
        }, 'tRPC Error');
      },
    },
  });

  // Insights generation rate limit (stricter)
  server.addHook('preHandler', async (request, reply) => {
    if (request.url.includes('/api/trpc/insights.generate')) {
      const rateLimitResult = await server.rateLimit({
        max: RATE_LIMITS.insights.max,
        timeWindow: RATE_LIMITS.insights.timeWindow,
      })(request, reply);
      
      if (rateLimitResult) {
        return reply.code(429).send({
          error: 'Too many insight generation requests',
          retryAfter: rateLimitResult,
        });
      }
    }
  });

  // ─── Clerk Webhook Handler ───────────────────────────────────────────────

  server.post('/api/webhooks/clerk', async (request, reply) => {
    try {
      const signature = request.headers['svix-signature'] as string;
      const timestamp = request.headers['svix-timestamp'] as string;
      const body = JSON.stringify(request.body);

      if (!signature || !timestamp) {
        return reply.code(400).send({ error: 'Missing webhook signature headers' });
      }

      const event = await verifyClerkWebhook(body, signature, timestamp);
      
      server.log.info({ eventType: event.type }, 'Clerk webhook received');

      // Handle different webhook events
      switch (event.type) {
        case 'user.created':
          // TODO: Initialize user profile in database
          server.log.info({ userId: event.data.id }, 'New user created');
          break;
        case 'user.deleted':
          // TODO: Cleanup user data
          server.log.info({ userId: event.data.id }, 'User deleted');
          break;
        default:
          server.log.debug({ eventType: event.type }, 'Unhandled webhook event');
      }

      return reply.code(200).send({ received: true });
    } catch (error) {
      server.log.error({ error }, 'Clerk webhook verification failed');
      return reply.code(400).send({ error: 'Invalid webhook signature' });
    }
  });

  // ─── Global Error Handler ────────────────────────────────────────────────

  server.setErrorHandler((error, request, reply) => {
    // Zod validation errors
    if (error instanceof ZodError) {
      server.log.warn({ error: error.errors, path: request.url }, 'Validation error');
      return reply.code(400).send({
        error: 'Validation failed',
        details: error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        })),
      });
    }

    // tRPC errors
    if (error instanceof TRPCError) {
      const statusCode = {
        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NOT_FOUND: 404,
        TIMEOUT: 408,
        CONFLICT: 409,
        PRECONDITION_FAILED: 412,
        PAYLOAD_TOO_LARGE: 413,
        TOO_MANY_REQUESTS: 429,
        CLIENT_CLOSED_REQUEST: 499,
        INTERNAL_SERVER_ERROR: 500,
      }[error.code] || 500;

      server.log.error({ 
        code: error.code, 
        message: error.message,
        path: request.url,
      }, 'tRPC error');

      return reply.code(statusCode).send({
        error: error.message,
        code: error.code,
      });
    }

    // MongoDB errors
    if (error.name === 'MongoError' || error.name === 'MongoServerError') {
      server.log.error({ error, path: request.url }, 'MongoDB error');
      
      // Duplicate key error
      if ((error as any).code === 11000) {
        return reply.code(409).send({
          error: 'Resource already exists',
        });
      }

      return reply.code(500).send({
        error: 'Database error',
      });
    }

    // Unknown errors
    server.log.error({ 
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
      },
      path: request.url,
    }, 'Unhandled error');

    return reply.code(500).send({
      error: env.NODE_ENV === 'production' 
        ? 'Internal server error' 
        : error.message,
    });
  });

  // ─── Graceful Shutdown ───────────────────────────────────────────────────

  const gracefulShutdown = async (signal: string) => {
    server.log.info(`${signal} received, starting graceful shutdown`);

    try {
      // Stop accepting new requests
      await server.close();
      server.log.info('✅ Fastify server closed');

      // Drain BullMQ queues
      await Promise.all([
        insightQueue.close(),
        notificationQueue.close(),
      ]);
      server.log.info('✅ BullMQ queues closed');

      // Close database connections
      await mongoose.connection.close();
      server.log.info('✅ MongoDB connection closed');

      process.exit(0);
    } catch (error) {
      server.log.error({ error }, '❌ Error during graceful shutdown');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  return server;
}

/**
 * Start the Fastify server.
 */
async function start() {
  try {
    const server = await createServer();

    await server.listen({
      port: env.PORT,
      host: env.HOST,
    });

    server.log.info(`🚀 Smart Money Assistant API running on http://${env.HOST}:${env.PORT}`);
    server.log.info(`📡 tRPC endpoint: http://${env.HOST}:${env.PORT}/api/trpc`);
    server.log.info(`🏥 Health check: http://${env.HOST}:${env.PORT}/health`);
    
    if (env.NODE_ENV === 'development') {
      server.log.info(`📊 Bull Board: http://${env.HOST}:${env.PORT}/admin/queues`);
    }
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start server if this file is executed directly
if (require.main === module) {
  start();
}

export { createServer, start };
