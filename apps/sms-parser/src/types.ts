/**
 * Type definitions for SMS parser service.
 */

import type { ParsedSmsFields, TransactionType } from '@smartmoney/sms-regex';

/**
 * Input SMS message.
 */
export interface SmsMessage {
  sender: string;
  body: string;
  timestamp: Date;
}

/**
 * Merchant normalization result from Python service.
 */
export interface MerchantNormalizationResult {
  raw: string;
  normalized: string;
  confidence: number;
  category?: string;
}

/**
 * SMS parse result with enriched data.
 */
export interface SmsParseResult {
  success: boolean;
  smsHash: string;
  sender: string;
  body: string;
  timestamp: Date;
  
  // Parsed transaction data (if success)
  amount?: number; // In paise
  type?: TransactionType;
  merchantRaw?: string;
  merchantNormalized?: string;
  merchantConfidence?: number;
  category?: string;
  accountLast4?: string;
  balance?: number; // In paise
  transactionRef?: string;
  upiId?: string;
  date?: Date;
  
  // Error info (if failed)
  error?: string;
  confidence?: number;
}

/**
 * Parser configuration.
 */
export interface ParserConfig {
  merchantNormalizerUrl: string;
  batchSize?: number;
  timeout?: number;
}
