/**
 * SMS Parser Service - Main orchestration logic.
 * 
 * Pipeline:
 * 1. Parse SMS messages using sms-regex
 * 2. Batch merchant names and normalize via Python service
 * 3. Enrich results with normalized merchant data
 * 4. Calculate SMS hash for deduplication
 * 5. Return enriched parse results
 */

import { parse } from '@smartmoney/sms-regex';
import { MerchantNormalizerClient } from './http';
import type {
  SmsMessage,
  SmsParseResult,
  ParserConfig,
  MerchantNormalizationResult,
} from './types';
import { generateSmsHash, batchArray, validateSmsMessage } from './utils';

/**
 * Default configuration.
 */
const DEFAULT_CONFIG: Required<ParserConfig> = {
  merchantNormalizerUrl: process.env.MERCHANT_NORMALIZER_URL || 'http://localhost:8001',
  batchSize: 500,
  timeout: 5000,
};

/**
 * SMS Parser class.
 */
export class SmsParser {
  private config: Required<ParserConfig>;
  private merchantClient: MerchantNormalizerClient;

  constructor(config?: Partial<ParserConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.merchantClient = new MerchantNormalizerClient(
      this.config.merchantNormalizerUrl,
      this.config.timeout
    );
  }

  /**
   * Parse SMS messages and enrich with merchant normalization.
   * 
   * @param messages - Array of SMS messages to parse
   * @param userId - User ID for context (not used in parsing, but included in result)
   * @returns Array of parse results
   */
  async parseSmsMessages(
    messages: SmsMessage[],
    userId: string
  ): Promise<SmsParseResult[]> {
    // Validate input
    if (!Array.isArray(messages)) {
      throw new Error('messages must be an array');
    }

    if (messages.length === 0) {
      return [];
    }

    if (messages.length > this.config.batchSize) {
      throw new Error(
        `Cannot process more than ${this.config.batchSize} messages at once`
      );
    }

    // Validate all messages
    for (let i = 0; i < messages.length; i++) {
      if (!validateSmsMessage(messages[i])) {
        throw new Error(`Invalid message at index ${i}`);
      }
    }

    // Step 1: Parse all SMS messages using sms-regex
    const parseResults = messages.map((message) => {
      const smsHash = generateSmsHash(message);
      const parseResult = parse(message.sender, message.body);

      return {
        message,
        smsHash,
        parseResult,
      };
    });

    // Step 2: Extract all merchant names for batch normalization
    const merchantsToNormalize: string[] = [];
    const merchantIndexMap: Map<number, number> = new Map(); // parseResult index -> merchant array index

    parseResults.forEach((result, index) => {
      if (result.parseResult.success && result.parseResult.fields?.merchantRaw) {
        merchantIndexMap.set(index, merchantsToNormalize.length);
        merchantsToNormalize.push(result.parseResult.fields.merchantRaw);
      }
    });

    // Step 3: Batch normalize all merchants (single HTTP call)
    let normalizedMerchants: MerchantNormalizationResult[] = [];
    
    if (merchantsToNormalize.length > 0) {
      try {
        normalizedMerchants = await this.merchantClient.normalize(merchantsToNormalize);
      } catch (error) {
        console.error('Merchant normalization failed:', error);
        // Continue without normalization - use raw merchant names
      }
    }

    // Step 4: Enrich parse results with normalized merchant data
    const enrichedResults: SmsParseResult[] = parseResults.map((result, index) => {
      const { message, smsHash, parseResult } = result;

      // Base result
      const baseResult: SmsParseResult = {
        success: parseResult.success,
        smsHash,
        sender: message.sender,
        body: message.body,
        timestamp: message.timestamp,
        confidence: parseResult.confidence,
      };

      // If parsing failed, return with error
      if (!parseResult.success || !parseResult.fields) {
        return {
          ...baseResult,
          error: parseResult.error || 'Failed to parse SMS',
        };
      }

      // Get normalized merchant data if available
      const merchantIndex = merchantIndexMap.get(index);
      const normalizedMerchant =
        merchantIndex !== undefined ? normalizedMerchants[merchantIndex] : undefined;

      // Build enriched result
      const enrichedResult: SmsParseResult = {
        ...baseResult,
        amount: parseResult.fields.amount,
        type: parseResult.fields.type,
        merchantRaw: parseResult.fields.merchantRaw,
        merchantNormalized: normalizedMerchant?.normalized || parseResult.fields.merchantRaw,
        merchantConfidence: normalizedMerchant?.confidence,
        category: normalizedMerchant?.category || 'Others',
        accountLast4: parseResult.fields.accountLast4,
        balance: parseResult.fields.balance,
        transactionRef: parseResult.fields.transactionRef,
        upiId: parseResult.fields.upiId,
        date: parseResult.fields.date,
      };

      return enrichedResult;
    });

    return enrichedResults;
  }

  /**
   * Health check for the parser and its dependencies.
   */
  async healthCheck(): Promise<{
    parser: boolean;
    merchantNormalizer: boolean;
  }> {
    const merchantNormalizerHealthy = await this.merchantClient.healthCheck();

    return {
      parser: true,
      merchantNormalizer: merchantNormalizerHealthy,
    };
  }
}

/**
 * Create a new SMS parser instance.
 */
export function createSmsParser(config?: Partial<ParserConfig>): SmsParser {
  return new SmsParser(config);
}

/**
 * Parse SMS messages (convenience function).
 */
export async function parseSmsMessages(
  messages: SmsMessage[],
  userId: string,
  config?: Partial<ParserConfig>
): Promise<SmsParseResult[]> {
  const parser = createSmsParser(config);
  return parser.parseSmsMessages(messages, userId);
}

// Export types
export type {
  SmsMessage,
  SmsParseResult,
  ParserConfig,
  MerchantNormalizationResult,
} from './types';

export { MerchantNormalizerClient } from './http';
export { generateSmsHash, batchArray, validateSmsMessage } from './utils';
