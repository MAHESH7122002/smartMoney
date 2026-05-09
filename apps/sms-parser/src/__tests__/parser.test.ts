/**
 * Integration tests for SMS parser service.
 */

import { SmsParser, parseSmsMessages } from '../index';
import type { SmsMessage, MerchantNormalizationResult } from '../types';
import { generateSmsHash, batchArray, validateSmsMessage } from '../utils';

// Mock fetch globally
global.fetch = jest.fn();

describe('SmsParser', () => {
  let parser: SmsParser;

  beforeEach(() => {
    parser = new SmsParser({
      merchantNormalizerUrl: 'http://localhost:8001',
      timeout: 5000,
    });
    jest.clearAllMocks();
  });

  describe('parseSmsMessages', () => {
    it('should parse valid SMS messages successfully', async () => {
      const messages: SmsMessage[] = [
        {
          sender: 'HDFCBK',
          body: 'Rs.1,250.00 debited from A/c **4567 on 15-Jan-24 at SWIGGY BANGALORE. Avl Bal: Rs.45,678.90',
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
        {
          sender: 'SBIINB',
          body: 'Rs.500.00 credited to A/c XX7890 from SALARY CREDIT. Avl Bal: Rs.50,000.00',
          timestamp: new Date('2024-01-16T09:00:00Z'),
        },
      ];

      // Mock merchant normalizer response
      const mockNormalizeResponse: MerchantNormalizationResult[] = [
        {
          raw: 'SWIGGY BANGALORE',
          normalized: 'Swiggy',
          confidence: 0.9,
          category: 'Food & Dining',
        },
        {
          raw: 'SALARY CREDIT',
          normalized: 'Salary Credit',
          confidence: 0.5,
          category: 'Others',
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: mockNormalizeResponse }),
      });

      const results = await parser.parseSmsMessages(messages, 'user123');

      expect(results).toHaveLength(2);

      // Check first result (debit)
      expect(results[0].success).toBe(true);
      expect(results[0].amount).toBe(125000); // 1250 rupees in paise
      expect(results[0].type).toBe('DEBIT');
      expect(results[0].merchantRaw).toBe('SWIGGY BANGALORE');
      expect(results[0].merchantNormalized).toBe('Swiggy');
      expect(results[0].category).toBe('Food & Dining');
      expect(results[0].merchantConfidence).toBe(0.9);
      expect(results[0].smsHash).toBeTruthy();

      // Check second result (credit)
      expect(results[1].success).toBe(true);
      expect(results[1].amount).toBe(50000); // 500 rupees in paise
      expect(results[1].type).toBe('CREDIT');
      expect(results[1].merchantNormalized).toBe('Salary Credit');
    });

    it('should handle failed SMS parsing', async () => {
      const messages: SmsMessage[] = [
        {
          sender: 'RANDOM',
          body: 'This is not a transaction message',
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
      ];

      const results = await parser.parseSmsMessages(messages, 'user123');

      expect(results).toHaveLength(1);
      expect(results[0].success).toBe(false);
      expect(results[0].error).toBeTruthy();
      expect(results[0].confidence).toBe(0);
    });

    it('should batch merchant normalization (single HTTP call)', async () => {
      const messages: SmsMessage[] = [
        {
          sender: 'HDFCBK',
          body: 'Rs.100 debited from A/c **1234 at SWIGGY',
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
        {
          sender: 'SBIINB',
          body: 'Rs.200 debited from A/c XX5678 at AMAZON',
          timestamp: new Date('2024-01-15T11:00:00Z'),
        },
        {
          sender: 'ICICIB',
          body: 'Rs.300 debited from A/c **9012 at UBER',
          timestamp: new Date('2024-01-15T12:00:00Z'),
        },
      ];

      const mockNormalizeResponse: MerchantNormalizationResult[] = [
        { raw: 'SWIGGY', normalized: 'Swiggy', confidence: 1.0, category: 'Food & Dining' },
        { raw: 'AMAZON', normalized: 'Amazon', confidence: 1.0, category: 'Shopping' },
        { raw: 'UBER', normalized: 'Uber', confidence: 1.0, category: 'Transport' },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: mockNormalizeResponse }),
      });

      await parser.parseSmsMessages(messages, 'user123');

      // Should only call fetch once (batched)
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Check the request payload
      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      expect(fetchCall[0]).toBe('http://localhost:8001/normalize');
      
      const requestBody = JSON.parse(fetchCall[1].body);
      expect(requestBody.merchants).toEqual(['SWIGGY', 'AMAZON', 'UBER']);
    });

    it('should handle merchant normalizer failure gracefully', async () => {
      const messages: SmsMessage[] = [
        {
          sender: 'HDFCBK',
          body: 'Rs.100 debited from A/c **1234 at SWIGGY',
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
      ];

      // Mock fetch failure
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const results = await parser.parseSmsMessages(messages, 'user123');

      // Should still return results with raw merchant names
      expect(results).toHaveLength(1);
      expect(results[0].success).toBe(true);
      expect(results[0].merchantRaw).toBe('SWIGGY');
      expect(results[0].merchantNormalized).toBe('SWIGGY'); // Falls back to raw
    });

    it('should validate input messages', async () => {
      const invalidMessages = [
        { sender: '', body: 'test', timestamp: new Date() }, // Empty sender
      ] as SmsMessage[];

      await expect(
        parser.parseSmsMessages(invalidMessages, 'user123')
      ).rejects.toThrow('Invalid message');
    });

    it('should reject empty message array', async () => {
      const results = await parser.parseSmsMessages([], 'user123');
      expect(results).toEqual([]);
    });

    it('should reject too many messages', async () => {
      const messages = Array(501).fill({
        sender: 'TEST',
        body: 'test',
        timestamp: new Date(),
      }) as SmsMessage[];

      await expect(
        parser.parseSmsMessages(messages, 'user123')
      ).rejects.toThrow('Cannot process more than 500 messages');
    });

    it('should generate unique SMS hashes', async () => {
      const messages: SmsMessage[] = [
        {
          sender: 'HDFCBK',
          body: 'Rs.100 debited from A/c **1234 at SWIGGY',
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
        {
          sender: 'HDFCBK',
          body: 'Rs.100 debited from A/c **1234 at SWIGGY',
          timestamp: new Date('2024-01-15T10:31:00Z'), // Different timestamp
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [] }),
      });

      const results = await parser.parseSmsMessages(messages, 'user123');

      // Hashes should be different due to different timestamps
      expect(results[0].smsHash).not.toBe(results[1].smsHash);
    });

    it('should handle mixed success and failure', async () => {
      const messages: SmsMessage[] = [
        {
          sender: 'HDFCBK',
          body: 'Rs.100 debited from A/c **1234 at SWIGGY',
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
        {
          sender: 'RANDOM',
          body: 'Not a transaction',
          timestamp: new Date('2024-01-15T10:31:00Z'),
        },
        {
          sender: 'SBIINB',
          body: 'Rs.200 credited to A/c XX5678',
          timestamp: new Date('2024-01-15T10:32:00Z'),
        },
      ];

      const mockNormalizeResponse: MerchantNormalizationResult[] = [
        { raw: 'SWIGGY', normalized: 'Swiggy', confidence: 1.0, category: 'Food & Dining' },
        { raw: 'credited to A', normalized: 'Cash Deposit', confidence: 0.3, category: 'Others' },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: mockNormalizeResponse }),
      });

      const results = await parser.parseSmsMessages(messages, 'user123');

      expect(results).toHaveLength(3);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[2].success).toBe(true);
    });
  });

  describe('healthCheck', () => {
    it('should check health of parser and merchant normalizer', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      const health = await parser.healthCheck();

      expect(health.parser).toBe(true);
      expect(health.merchantNormalizer).toBe(true);
    });

    it('should handle merchant normalizer being down', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection refused'));

      const health = await parser.healthCheck();

      expect(health.parser).toBe(true);
      expect(health.merchantNormalizer).toBe(false);
    });
  });
});

describe('parseSmsMessages (convenience function)', () => {
  it('should work as a standalone function', async () => {
    const messages: SmsMessage[] = [
      {
        sender: 'HDFCBK',
        body: 'Rs.100 debited from A/c **1234 at SWIGGY',
        timestamp: new Date('2024-01-15T10:30:00Z'),
      },
    ];

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          { raw: 'SWIGGY', normalized: 'Swiggy', confidence: 1.0, category: 'Food & Dining' },
        ],
      }),
    });

    const results = await parseSmsMessages(messages, 'user123');

    expect(results).toHaveLength(1);
    expect(results[0].success).toBe(true);
  });
});

describe('Utility functions', () => {
  describe('generateSmsHash', () => {
    it('should generate consistent hash for same message', () => {
      const message: SmsMessage = {
        sender: 'HDFCBK',
        body: 'Rs.100 debited from A/c **1234 at SWIGGY',
        timestamp: new Date('2024-01-15T10:30:00Z'),
      };

      const hash1 = generateSmsHash(message);
      const hash2 = generateSmsHash(message);

      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(64); // SHA256 hex length
    });

    it('should generate different hash for different messages', () => {
      const message1: SmsMessage = {
        sender: 'HDFCBK',
        body: 'Rs.100 debited',
        timestamp: new Date('2024-01-15T10:30:00Z'),
      };

      const message2: SmsMessage = {
        sender: 'SBIINB',
        body: 'Rs.100 debited',
        timestamp: new Date('2024-01-15T10:30:00Z'),
      };

      const hash1 = generateSmsHash(message1);
      const hash2 = generateSmsHash(message2);

      expect(hash1).not.toBe(hash2);
    });

    it('should use only first 100 chars of body', () => {
      const longBody = 'A'.repeat(200);
      
      const message1: SmsMessage = {
        sender: 'TEST',
        body: longBody,
        timestamp: new Date('2024-01-15T10:30:00Z'),
      };

      const message2: SmsMessage = {
        sender: 'TEST',
        body: longBody.slice(0, 100) + 'B'.repeat(100),
        timestamp: new Date('2024-01-15T10:30:00Z'),
      };

      const hash1 = generateSmsHash(message1);
      const hash2 = generateSmsHash(message2);

      // Should be same because only first 100 chars are used
      expect(hash1).toBe(hash2);
    });
  });

  describe('batchArray', () => {
    it('should batch array into chunks', () => {
      const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const batches = batchArray(array, 3);

      expect(batches).toEqual([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        [10],
      ]);
    });

    it('should handle empty array', () => {
      const batches = batchArray([], 3);
      expect(batches).toEqual([]);
    });

    it('should handle batch size larger than array', () => {
      const array = [1, 2, 3];
      const batches = batchArray(array, 10);

      expect(batches).toEqual([[1, 2, 3]]);
    });
  });

  describe('validateSmsMessage', () => {
    it('should validate correct message', () => {
      const message: SmsMessage = {
        sender: 'HDFCBK',
        body: 'Test message',
        timestamp: new Date(),
      };

      expect(validateSmsMessage(message)).toBe(true);
    });

    it('should reject message with empty sender', () => {
      const message = {
        sender: '',
        body: 'Test',
        timestamp: new Date(),
      };

      expect(validateSmsMessage(message)).toBe(false);
    });

    it('should reject message with empty body', () => {
      const message = {
        sender: 'TEST',
        body: '',
        timestamp: new Date(),
      };

      expect(validateSmsMessage(message)).toBe(false);
    });

    it('should reject message with invalid timestamp', () => {
      const message = {
        sender: 'TEST',
        body: 'Test',
        timestamp: 'not a date',
      };

      expect(validateSmsMessage(message)).toBe(false);
    });

    it('should reject null or undefined', () => {
      expect(validateSmsMessage(null)).toBe(false);
      expect(validateSmsMessage(undefined)).toBe(false);
    });
  });
});

describe('Performance', () => {
  it('should process 500 messages in under 3 seconds', async () => {
    const parser = new SmsParser();

    // Generate 500 test messages
    const messages: SmsMessage[] = Array.from({ length: 500 }, (_, i) => ({
      sender: 'HDFCBK',
      body: `Rs.${100 + i} debited from A/c **1234 at MERCHANT${i}`,
      timestamp: new Date(`2024-01-15T${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:00Z`),
    }));

    // Mock merchant normalizer with realistic delay
    (global.fetch as jest.Mock).mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
      return {
        ok: true,
        json: async () => ({
          results: Array(500).fill({
            raw: 'MERCHANT',
            normalized: 'Merchant',
            confidence: 0.9,
            category: 'Shopping',
          }),
        }),
      };
    });

    const startTime = Date.now();
    const results = await parser.parseSmsMessages(messages, 'user123');
    const elapsed = Date.now() - startTime;

    expect(results).toHaveLength(500);
    expect(elapsed).toBeLessThan(3000); // Under 3 seconds

    console.log(`\n⏱️  Processed 500 messages in ${elapsed}ms`);
  }, 10000); // 10 second timeout for this test
});
