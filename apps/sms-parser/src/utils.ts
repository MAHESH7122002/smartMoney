/**
 * Utility functions for SMS parser.
 */

import { createHash } from 'crypto';
import type { SmsMessage } from './types';

/**
 * Generate SHA256 hash for SMS deduplication.
 * Hash is based on: sender + first 100 chars of body + timestamp
 */
export function generateSmsHash(message: SmsMessage): string {
  const bodyPrefix = message.body.slice(0, 100);
  const timestamp = message.timestamp.toISOString();
  const input = `${message.sender}:${bodyPrefix}:${timestamp}`;
  
  return createHash('sha256').update(input).digest('hex');
}

/**
 * Batch an array into chunks of specified size.
 */
export function batchArray<T>(array: T[], batchSize: number): T[][] {
  const batches: T[][] = [];
  
  for (let i = 0; i < array.length; i += batchSize) {
    batches.push(array.slice(i, i + batchSize));
  }
  
  return batches;
}

/**
 * Validate SMS message.
 */
export function validateSmsMessage(message: unknown): message is SmsMessage {
  if (typeof message !== 'object' || message === null) {
    return false;
  }

  const msg = message as Record<string, unknown>;

  return (
    typeof msg.sender === 'string' &&
    msg.sender.length > 0 &&
    typeof msg.body === 'string' &&
    msg.body.length > 0 &&
    msg.timestamp instanceof Date &&
    !isNaN(msg.timestamp.getTime())
  );
}
