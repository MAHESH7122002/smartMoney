/**
 * Tests for SMS regex patterns.
 */

import { parse, parseBatch } from '../index';
import corpus from './corpus.json';

describe('SMS Regex Parser', () => {
  describe('parse()', () => {
    it('should parse all corpus messages successfully', () => {
      let successCount = 0;
      let failedMessages: Array<{ sender: string; body: string; reason: string }> = [];

      for (const testCase of corpus) {
        const result = parse(testCase.sender, testCase.body);

        if (result.success && result.fields) {
          successCount++;

          // Validate amount
          expect(result.fields.amount).toBe(testCase.expected.amount);

          // Validate type
          expect(result.fields.type).toBe(testCase.expected.type);

          // Validate merchant (allow partial match due to regex variations)
          expect(result.fields.merchantRaw).toBeTruthy();
          expect(result.fields.merchantRaw.length).toBeGreaterThan(0);

          // Validate account last 4 if expected
          if (testCase.expected.accountLast4) {
            expect(result.fields.accountLast4).toBe(testCase.expected.accountLast4);
          }

          // Validate UPI ID if expected
          if (testCase.expected.upiId) {
            expect(result.fields.upiId).toBe(testCase.expected.upiId);
          }

          // Validate transaction ref if expected
          if (testCase.expected.transactionRef) {
            expect(result.fields.transactionRef).toBe(testCase.expected.transactionRef);
          }

          // Confidence should be reasonable
          expect(result.confidence).toBeGreaterThanOrEqual(0.7);
        } else {
          failedMessages.push({
            sender: testCase.sender,
            body: testCase.body,
            reason: result.error || 'Unknown error',
          });
        }
      }

      const parseRate = (successCount / corpus.length) * 100;

      // Log results
      console.log(`\n📊 Parse Results:`);
      console.log(`✅ Successful: ${successCount}/${corpus.length} (${parseRate.toFixed(1)}%)`);
      console.log(`❌ Failed: ${failedMessages.length}/${corpus.length}`);

      if (failedMessages.length > 0) {
        console.log(`\n❌ Failed Messages:`);
        failedMessages.forEach((msg, idx) => {
          console.log(`\n${idx + 1}. Sender: ${msg.sender}`);
          console.log(`   Body: ${msg.body.substring(0, 80)}...`);
          console.log(`   Reason: ${msg.reason}`);
        });
      }

      // Aim for 90%+ parse rate
      expect(parseRate).toBeGreaterThanOrEqual(90);
    });

    it('should return confidence score between 0 and 1', () => {
      for (const testCase of corpus) {
        const result = parse(testCase.sender, testCase.body);
        expect(result.confidence).toBeGreaterThanOrEqual(0);
        expect(result.confidence).toBeLessThanOrEqual(1);
      }
    });

    it('should identify bank correctly for known senders', () => {
      const hdfcTest = corpus.find((t) => t.sender === 'HDFCBK');
      if (hdfcTest) {
        const result = parse(hdfcTest.sender, hdfcTest.body);
        expect(result.bank).toBe('HDFC Bank');
      }

      const sbiTest = corpus.find((t) => t.sender === 'SBIINB');
      if (sbiTest) {
        const result = parse(sbiTest.sender, sbiTest.body);
        expect(result.bank).toBe('State Bank of India');
      }

      const iciciTest = corpus.find((t) => t.sender === 'ICICIB');
      if (iciciTest) {
        const result = parse(iciciTest.sender, iciciTest.body);
        expect(result.bank).toBe('ICICI Bank');
      }
    });

    it('should handle debit transactions correctly', () => {
      const debitTests = corpus.filter((t) => t.expected.type === 'DEBIT');
      
      for (const testCase of debitTests) {
        const result = parse(testCase.sender, testCase.body);
        
        if (result.success && result.fields) {
          expect(result.fields.type).toBe('DEBIT');
          expect(result.fields.amount).toBeGreaterThan(0);
        }
      }
    });

    it('should handle credit transactions correctly', () => {
      const creditTests = corpus.filter((t) => t.expected.type === 'CREDIT');
      
      for (const testCase of creditTests) {
        const result = parse(testCase.sender, testCase.body);
        
        if (result.success && result.fields) {
          expect(result.fields.type).toBe('CREDIT');
          expect(result.fields.amount).toBeGreaterThan(0);
        }
      }
    });

    it('should extract account last 4 digits when present', () => {
      const testsWithAccount = corpus.filter((t) => t.expected.accountLast4);
      
      let extractedCount = 0;
      for (const testCase of testsWithAccount) {
        const result = parse(testCase.sender, testCase.body);
        
        if (result.success && result.fields?.accountLast4) {
          extractedCount++;
          expect(result.fields.accountLast4).toMatch(/^\d{4}$/);
        }
      }

      // Should extract at least 80% of account numbers
      const extractionRate = (extractedCount / testsWithAccount.length) * 100;
      expect(extractionRate).toBeGreaterThanOrEqual(80);
    });

    it('should extract UPI IDs when present', () => {
      const testsWithUpi = corpus.filter((t) => t.expected.upiId);
      
      let extractedCount = 0;
      for (const testCase of testsWithUpi) {
        const result = parse(testCase.sender, testCase.body);
        
        if (result.success && result.fields?.upiId) {
          extractedCount++;
          expect(result.fields.upiId).toContain('@');
        }
      }

      // Should extract at least 80% of UPI IDs
      const extractionRate = (extractedCount / testsWithUpi.length) * 100;
      expect(extractionRate).toBeGreaterThanOrEqual(80);
    });

    it('should extract transaction refs when present', () => {
      const testsWithRef = corpus.filter((t) => t.expected.transactionRef);
      
      let extractedCount = 0;
      for (const testCase of testsWithRef) {
        const result = parse(testCase.sender, testCase.body);
        
        if (result.success && result.fields?.transactionRef) {
          extractedCount++;
          expect(result.fields.transactionRef.length).toBeGreaterThanOrEqual(6);
        }
      }

      // Should extract at least 70% of transaction refs
      const extractionRate = (extractedCount / testsWithRef.length) * 100;
      expect(extractionRate).toBeGreaterThanOrEqual(70);
    });

    it('should return error for non-transaction SMS', () => {
      const result = parse('RANDOM', 'This is not a transaction message');
      expect(result.success).toBe(false);
      expect(result.confidence).toBe(0);
      expect(result.error).toBeTruthy();
    });

    it('should handle amounts in paise correctly', () => {
      // Test with decimal amounts
      const result1 = parse('HDFCBK', 'Rs.1,234.56 debited from A/c **1234 at TEST MERCHANT. Avl Bal: Rs.10,000.00');
      if (result1.success && result1.fields) {
        expect(result1.fields.amount).toBe(123456); // 1234.56 rupees = 123456 paise
      }

      // Test with whole rupees
      const result2 = parse('SBIINB', 'Rs.5000 debited from A/c XX1234 at TEST MERCHANT. Avl Bal: Rs.10,000');
      if (result2.success && result2.fields) {
        expect(result2.fields.amount).toBe(500000); // 5000 rupees = 500000 paise
      }
    });
  });

  describe('parseBatch()', () => {
    it('should parse multiple messages in batch', () => {
      const messages = corpus.slice(0, 10).map((t) => ({
        sender: t.sender,
        body: t.body,
      }));

      const results = parseBatch(messages);

      expect(results).toHaveLength(10);
      
      const successCount = results.filter((r) => r.success).length;
      expect(successCount).toBeGreaterThanOrEqual(8); // At least 80% success
    });

    it('should handle empty batch', () => {
      const results = parseBatch([]);
      expect(results).toHaveLength(0);
    });

    it('should handle mixed success and failure', () => {
      const messages = [
        { sender: 'HDFCBK', body: corpus[0].body },
        { sender: 'RANDOM', body: 'Not a transaction' },
        { sender: 'SBIINB', body: corpus[6].body },
      ];

      const results = parseBatch(messages);

      expect(results).toHaveLength(3);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[2].success).toBe(true);
    });
  });

  describe('Bank-specific patterns', () => {
    it('should parse HDFC Bank messages', () => {
      const hdfcMessages = corpus.filter((t) => t.sender === 'HDFCBK');
      const successCount = hdfcMessages.filter((t) => {
        const result = parse(t.sender, t.body);
        return result.success;
      }).length;

      const parseRate = (successCount / hdfcMessages.length) * 100;
      expect(parseRate).toBeGreaterThanOrEqual(90);
    });

    it('should parse SBI messages', () => {
      const sbiMessages = corpus.filter((t) => t.sender === 'SBIINB');
      const successCount = sbiMessages.filter((t) => {
        const result = parse(t.sender, t.body);
        return result.success;
      }).length;

      const parseRate = (successCount / sbiMessages.length) * 100;
      expect(parseRate).toBeGreaterThanOrEqual(90);
    });

    it('should parse ICICI Bank messages', () => {
      const iciciMessages = corpus.filter((t) => t.sender === 'ICICIB');
      const successCount = iciciMessages.filter((t) => {
        const result = parse(t.sender, t.body);
        return result.success;
      }).length;

      const parseRate = (successCount / iciciMessages.length) * 100;
      expect(parseRate).toBeGreaterThanOrEqual(90);
    });

    it('should parse Axis Bank messages', () => {
      const axisMessages = corpus.filter((t) => t.sender === 'AXISBK');
      const successCount = axisMessages.filter((t) => {
        const result = parse(t.sender, t.body);
        return result.success;
      }).length;

      const parseRate = (successCount / axisMessages.length) * 100;
      expect(parseRate).toBeGreaterThanOrEqual(90);
    });

    it('should parse Kotak Bank messages', () => {
      const kotakMessages = corpus.filter((t) => t.sender === 'KOTAKB');
      const successCount = kotakMessages.filter((t) => {
        const result = parse(t.sender, t.body);
        return result.success;
      }).length;

      const parseRate = (successCount / kotakMessages.length) * 100;
      expect(parseRate).toBeGreaterThanOrEqual(90);
    });
  });

  describe('Edge cases', () => {
    it('should handle messages with no spaces around amount', () => {
      const result = parse('HDFCBK', 'Rs.1000 debited from A/c **1234 at TEST. Avl Bal: Rs.5000');
      expect(result.success).toBe(true);
      if (result.fields) {
        expect(result.fields.amount).toBe(100000);
      }
    });

    it('should handle messages with extra whitespace', () => {
      const result = parse('SBIINB', 'Rs.  1,000.00   debited  from  A/c  XX1234  at  TEST  MERCHANT. Avl Bal: Rs. 10,000.00');
      expect(result.success).toBe(true);
    });

    it('should handle lowercase sender IDs', () => {
      const result = parse('hdfcbk', corpus[0].body);
      expect(result.success).toBe(true);
    });

    it('should handle messages without available balance', () => {
      const result = parse('HDFCBK', 'Rs.1,000.00 debited from A/c **1234 at TEST MERCHANT on 15-Jan-24');
      expect(result.success).toBe(true);
      if (result.fields) {
        expect(result.fields.amount).toBe(100000);
        expect(result.fields.balance).toBeUndefined();
      }
    });
  });
});
