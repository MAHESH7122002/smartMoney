import { router, publicProcedure } from './init';
import { transactionsRouter } from './routers/transactions.router';
import { insightsRouter } from './routers/insights.router';
import { profileRouter } from './routers/profile.router';
import { smsRouter } from './routers/sms.router';

/**
 * Main application router.
 * Merges all domain-specific routers.
 */
export const appRouter = router({
  // Health check procedure
  health: publicProcedure.query(async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }),

  // Domain routers
  transactions: transactionsRouter,
  insights: insightsRouter,
  profile: profileRouter,
  sms: smsRouter,
});

/**
 * Export type definition of API for use in client.
 */
export type AppRouter = typeof appRouter;
