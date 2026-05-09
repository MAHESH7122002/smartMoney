/**
 * SMS regex parser for Indian bank transaction messages.
 */

import type { SmsParseResult, ParsedSmsFields } from './types';
import { allPatterns, extractAdditionalFields } from './patterns';
import { calculateConfidence } from './utils';

/**
 * Parse an SMS message and extract transaction details.
 * 
 * @param sender - SMS sender ID (e.g., "HDFCBK", "SBIINB")
 * @param body - SMS message body
 * @returns Parse result with confidence score
 */
export function parse(sender: string, body: string): SmsParseResult {
  const senderUpper = sender.toUpperCase();

  // Try bank-specific patterns first
  for (const pattern of allPatterns) {
    // Skip generic patterns in first pass
    if (pattern.bank === 'Generic') continue;

    // Check if sender matches
    if (pattern.senderIds.length > 0 && !pattern.senderIds.includes(senderUpper)) {
      continue;
    }

    const match = body.match(pattern.pattern);
    if (match) {
      const extracted = pattern.extractor(match);
      const additional = extractAdditionalFields(body);

      const fields: ParsedSmsFields = {
        amount: extracted.amount ?? 0,
        type: (extracted.type as 'DEBIT' | 'CREDIT') ?? 'DEBIT',
        merchantRaw: extracted.merchantRaw ?? 'Unknown',
        accountLast4: additional.accountLast4,
        balance: additional.balance,
        transactionRef: additional.transactionRef,
        upiId: additional.upiId,
        date: additional.date,
      };

      // Validate critical fields
      if (!fields.amount || fields.amount <= 0) {
        continue; // Try next pattern
      }

      const confidence = calculateConfidence({
        amount: fields.amount,
        type: fields.type,
        merchantRaw: fields.merchantRaw,
        accountLast4: fields.accountLast4,
        balance: fields.balance,
      });

      return {
        success: true,
        confidence,
        fields,
        bank: pattern.bank,
      };
    }
  }

  // Try generic patterns as fallback
  for (const pattern of allPatterns) {
    if (pattern.bank !== 'Generic') continue;

    const match = body.match(pattern.pattern);
    if (match) {
      const extracted = pattern.extractor(match);
      const additional = extractAdditionalFields(body);

      const fields: ParsedSmsFields = {
        amount: extracted.amount ?? 0,
        type: (extracted.type as 'DEBIT' | 'CREDIT') ?? 'DEBIT',
        merchantRaw: extracted.merchantRaw ?? 'Unknown',
        accountLast4: additional.accountLast4,
        balance: additional.balance,
        transactionRef: additional.transactionRef,
        upiId: additional.upiId,
        date: additional.date,
      };

      // Validate critical fields
      if (!fields.amount || fields.amount <= 0) {
        continue;
      }

      const confidence = calculateConfidence({
        amount: fields.amount,
        type: fields.type,
        merchantRaw: fields.merchantRaw,
        accountLast4: fields.accountLast4,
        balance: fields.balance,
      });

      return {
        success: true,
        confidence,
        fields,
        bank: 'Unknown Bank',
      };
    }
  }

  // No pattern matched
  return {
    success: false,
    confidence: 0,
    error: 'No matching pattern found',
  };
}

/**
 * Parse multiple SMS messages in batch.
 * 
 * @param messages - Array of { sender, body } objects
 * @returns Array of parse results
 */
export function parseBatch(messages: Array<{ sender: string; body: string }>): SmsParseResult[] {
  return messages.map(({ sender, body }) => parse(sender, body));
}

// Re-export types
export type { SmsParseResult, ParsedSmsFields, TransactionType } from './types';
