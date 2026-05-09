import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { FastifyAdapter } from '@bull-board/fastify';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

import { env } from '../config';
import {
  insightGenerationQueue,
  smsBatchQueue,
  notificationQueue,
} from '../jobs';

/**
 * Admin API key authentication middleware.
 */
async function authenticateAdmin(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const apiKey = request.headers['x-admin-api-key'];

  if (!apiKey || apiKey !== env.ADMIN_API_KEY) {
    reply.code(401).send({ error: 'Unauthorized' });
    return;
  }
}

/**
 * Register Bull Board dashboard.
 * Protected by admin API key header.
 */
export async function registerBullBoard(server: FastifyInstance): Promise<void> {
  const serverAdapter = new FastifyAdapter();

  createBullBoard({
    queues: [
      new BullMQAdapter(insightGenerationQueue),
      new BullMQAdapter(smsBatchQueue),
      new BullMQAdapter(notificationQueue),
    ],
    serverAdapter,
  });

  serverAdapter.setBasePath('/admin/queues');

  // Add authentication hook
  server.addHook('preHandler', async (request, reply) => {
    if (request.url.startsWith('/admin/queues')) {
      await authenticateAdmin(request, reply);
    }
  });

  await server.register(serverAdapter.registerPlugin(), {
    prefix: '/admin/queues',
    basePath: '/admin/queues',
  });

  server.log.info('📊 Bull Board available at /admin/queues (requires X-Admin-API-Key header)');
}
