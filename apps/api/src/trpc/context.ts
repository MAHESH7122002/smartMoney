import type { CreateFastifyContextOptions } from '@trpc/server/adapters/fastify';
import { verifyToken } from '@clerk/backend';

import { env } from '../config';

/**
 * tRPC context type.
 * Available in all tRPC procedures.
 */
export interface Context {
  userId: string | null;
  req: CreateFastifyContextOptions['req'];
  res: CreateFastifyContextOptions['res'];
}

/**
 * Create tRPC context from Fastify request.
 * Extracts and verifies Clerk JWT from Authorization header.
 */
export async function createContext({
  req,
  res,
}: CreateFastifyContextOptions): Promise<Context> {
  let userId: string | null = null;

  // Extract token from Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);

    try {
      // Verify Clerk JWT
      const payload = await verifyToken(token, {
        secretKey: env.CLERK_SECRET_KEY,
      });

      userId = payload.sub;
    } catch (error) {
      // Invalid token - log but don't throw (allow public procedures)
      req.log.warn({ error }, 'Invalid Clerk token');
    }
  }

  return {
    userId,
    req,
    res,
  };
}
