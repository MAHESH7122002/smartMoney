import mongoose from 'mongoose';

/**
 * MongoDB connection configuration.
 */
interface ConnectionConfig {
  uri: string;
  maxRetries?: number;
  retryDelay?: number;
  options?: mongoose.ConnectOptions;
}

/**
 * Connection state.
 */
let isConnected = false;
let connectionPromise: Promise<typeof mongoose> | null = null;

/**
 * Sleep utility for retry delays.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Connect to MongoDB with retry logic.
 * Implements exponential backoff for connection retries.
 * 
 * @param config - Connection configuration
 * @returns Mongoose instance
 */
export async function connectDB(config: ConnectionConfig): Promise<typeof mongoose> {
  // Return existing connection if already connected
  if (isConnected && mongoose.connection.readyState === 1) {
    console.log('✅ Using existing MongoDB connection');
    return mongoose;
  }

  // Return existing connection promise if connection in progress
  if (connectionPromise) {
    console.log('⏳ MongoDB connection in progress, waiting...');
    return connectionPromise;
  }

  const {
    uri,
    maxRetries = 5,
    retryDelay = 1000,
    options = {},
  } = config;

  const defaultOptions: mongoose.ConnectOptions = {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    ...options,
  };

  let attempt = 0;

  connectionPromise = (async () => {
    while (attempt < maxRetries) {
      try {
        attempt++;
        console.log(`🔌 Attempting MongoDB connection (${attempt}/${maxRetries})...`);

        await mongoose.connect(uri, defaultOptions);

        isConnected = true;
        console.log('✅ MongoDB connected successfully');

        // Set up connection event handlers
        mongoose.connection.on('error', (error) => {
          console.error('❌ MongoDB connection error:', error);
          isConnected = false;
        });

        mongoose.connection.on('disconnected', () => {
          console.warn('⚠️ MongoDB disconnected');
          isConnected = false;
        });

        mongoose.connection.on('reconnected', () => {
          console.log('✅ MongoDB reconnected');
          isConnected = true;
        });

        return mongoose;
      } catch (error) {
        console.error(`❌ MongoDB connection attempt ${attempt} failed:`, error);

        if (attempt >= maxRetries) {
          console.error('❌ Max retries reached. MongoDB connection failed.');
          connectionPromise = null;
          throw new Error(`Failed to connect to MongoDB after ${maxRetries} attempts`);
        }

        // Exponential backoff: 1s, 2s, 4s, 8s, 16s
        const delay = retryDelay * Math.pow(2, attempt - 1);
        console.log(`⏳ Retrying in ${delay}ms...`);
        await sleep(delay);
      }
    }

    throw new Error('Failed to connect to MongoDB');
  })();

  return connectionPromise;
}

/**
 * Disconnect from MongoDB.
 * Gracefully closes all connections.
 */
export async function disconnectDB(): Promise<void> {
  if (!isConnected) {
    console.log('ℹ️ MongoDB not connected, nothing to disconnect');
    return;
  }

  try {
    await mongoose.connection.close();
    isConnected = false;
    connectionPromise = null;
    console.log('✅ MongoDB disconnected successfully');
  } catch (error) {
    console.error('❌ Error disconnecting from MongoDB:', error);
    throw error;
  }
}

/**
 * Get current connection status.
 */
export function getConnectionStatus(): {
  isConnected: boolean;
  readyState: number;
  readyStateName: string;
} {
  const readyStateMap: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    isConnected,
    readyState: mongoose.connection.readyState,
    readyStateName: readyStateMap[mongoose.connection.readyState] || 'unknown',
  };
}

/**
 * Wait for MongoDB connection to be ready.
 * Useful for testing and initialization.
 */
export async function waitForConnection(timeoutMs = 10000): Promise<void> {
  const startTime = Date.now();

  while (!isConnected || mongoose.connection.readyState !== 1) {
    if (Date.now() - startTime > timeoutMs) {
      throw new Error(`MongoDB connection timeout after ${timeoutMs}ms`);
    }
    await sleep(100);
  }
}
