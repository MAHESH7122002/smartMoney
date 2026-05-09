/**
 * Database package barrel export.
 * Exports all models, connection utilities, and Redis helpers.
 */

// Models
export { Transaction, ITransaction, ITransactionModel } from './models/Transaction.model';
export { Insight, IInsight } from './models/Insight.model';
export { UserProfile, IUserProfile, ICategoryBudget } from './models/UserProfile.model';

// MongoDB connection
export {
  connectDB,
  disconnectDB,
  getConnectionStatus,
  waitForConnection,
} from './connection';

// Redis connection and helpers
export {
  connectRedis,
  getRedisClient,
  disconnectRedis,
  redis,
} from './redis';
