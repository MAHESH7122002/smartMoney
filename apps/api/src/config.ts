import { z } from 'zod';

/**
 * Environment variable validation schema.
 * All required environment variables for the Smart Money Assistant API.
 */
const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().regex(/^\d+$/).transform(Number).default('3000'),
  HOST: z.string().default('0.0.0.0'),

  // Database
  DATABASE_URL: z.string().url().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().url().min(1, 'REDIS_URL is required'),

  // Authentication
  CLERK_SECRET_KEY: z.string().min(1, 'CLERK_SECRET_KEY is required'),
  CLERK_WEBHOOK_SECRET: z.string().min(1, 'CLERK_WEBHOOK_SECRET is required'),

  // AI Services
  ANTHROPIC_API_KEY: z.string().min(1, 'ANTHROPIC_API_KEY is required'),

  // Email
  POSTMARK_API_KEY: z.string().min(1, 'POSTMARK_API_KEY is required'),

  // Microservices
  INSIGHTS_SERVICE_URL: z.string().url().optional(),
  SMS_PARSER_URL: z.string().url().optional(),

  // Admin
  ADMIN_API_KEY: z.string().min(1, 'ADMIN_API_KEY is required'),

  // Optional
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  CORS_ORIGIN: z.string().default('*'),
  PYTHON_SERVICE_URL: z.string().url().optional(),
});

/**
 * Validated environment variables.
 * Exported as a typed object for use throughout the application.
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Parse and validate environment variables.
 * Throws ZodError if validation fails.
 */
function validateEnv(): Env {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors.map((err) => `${err.path.join('.')}: ${err.message}`);
      console.error('❌ Environment variable validation failed:');
      missingVars.forEach((msg) => console.error(`  - ${msg}`));
      process.exit(1);
    }
    throw error;
  }
}

/**
 * Validated environment configuration.
 * Import this in other modules instead of accessing process.env directly.
 */
export const env = validateEnv();

/**
 * Application version from package.json.
 */
export const APP_VERSION = process.env.npm_package_version || '1.0.0';

/**
 * Rate limit configurations.
 */
export const RATE_LIMITS = {
  global: {
    max: 100,
    timeWindow: '1 minute',
  },
  insights: {
    max: 20,
    timeWindow: '1 minute',
  },
} as const;
