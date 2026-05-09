/**
 * SMS regex patterns for Indian banks.
 */

import type { SmsPattern, ParsedSmsFields } from './types';
import {
  parseIndianAmount,
  extractDate,
  extractAccountLast4,
  extractTransactionRef,
  extractUpiId,
} from './utils';

/**
 * HDFC Bank patterns.
 */
const hdfcPatterns: SmsPattern[] = [
  {
    bank: 'HDFC Bank',
    senderIds: ['HDFCBK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avbl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'HDFC Bank',
    senderIds: ['HDFCBK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(?:debited|credited).*?(?:UPI).*?(?:to|from)\s+([A-Z0-9\s@.-]+)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[0].toLowerCase().includes('debit') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[2].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * SBI patterns.
 */
const sbiPatterns: SmsPattern[] = [
  {
    bank: 'State Bank of India',
    senderIds: ['SBIINB'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|withdrawn|deposited).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('withdrawn') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'State Bank of India',
    senderIds: ['SBIINB'],
    pattern: /(?:Debited|Credited)\s+(?:Rs\.?|INR)\s*([\d,]+\.?\d*).*?(?:to|from)\s+([A-Z0-9\s@.-]+)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[0].toLowerCase().includes('debit') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[2].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * ICICI Bank patterns.
 */
const iciciPatterns: SmsPattern[] = [
  {
    bank: 'ICICI Bank',
    senderIds: ['ICICIB'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'ICICI Bank',
    senderIds: ['ICICIB'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(?:debited|credited).*?(?:UPI).*?(?:to|from)\s+([A-Z0-9\s@.-]+)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[0].toLowerCase().includes('debit') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[2].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * Axis Bank patterns.
 */
const axisPatterns: SmsPattern[] = [
  {
    bank: 'Axis Bank',
    senderIds: ['AXISBK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'Axis Bank',
    senderIds: ['AXISBK'],
    pattern: /(?:Debited|Credited)\s+(?:Rs\.?|INR)\s*([\d,]+\.?\d*).*?(?:to|from)\s+([A-Z0-9\s@.-]+)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[0].toLowerCase().includes('debit') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[2].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * Kotak Mahindra Bank patterns.
 */
const kotakPatterns: SmsPattern[] = [
  {
    bank: 'Kotak Mahindra Bank',
    senderIds: ['KOTAKB', 'KTKBNK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'Kotak Mahindra Bank',
    senderIds: ['KOTAKB', 'KTKBNK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(?:debited|credited).*?(?:UPI).*?(?:to|from)\s+([A-Z0-9\s@.-]+)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[0].toLowerCase().includes('debit') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[2].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * Punjab National Bank patterns.
 */
const pnbPatterns: SmsPattern[] = [
  {
    bank: 'Punjab National Bank',
    senderIds: ['PNBSMS'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|withdrawn|deposited).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('withdrawn') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'Punjab National Bank',
    senderIds: ['PNBSMS'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*deposited\s+to\s+A\/c/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = 'CREDIT';
      const merchantRaw = 'Cash Deposit';
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * Canara Bank patterns.
 */
const canaraPatterns: SmsPattern[] = [
  {
    bank: 'Canara Bank',
    senderIds: ['CANBNK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|withdrawn|deposited).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('withdrawn') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * Bank of Baroda patterns.
 */
const bobPatterns: SmsPattern[] = [
  {
    bank: 'Bank of Baroda',
    senderIds: ['BOIIND'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|withdrawn|deposited).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('withdrawn') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'Bank of Baroda',
    senderIds: ['BOIIND'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*deposited\s+to\s+A\/c/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = 'CREDIT';
      const merchantRaw = 'Cash Deposit';
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * IndusInd Bank patterns.
 */
const indusindPatterns: SmsPattern[] = [
  {
    bank: 'IndusInd Bank',
    senderIds: ['INDUSB'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * YES Bank patterns.
 */
const yesBankPatterns: SmsPattern[] = [
  {
    bank: 'YES Bank',
    senderIds: ['YESBNK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'YES Bank',
    senderIds: ['YESBNK'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(?:debited|credited).*?(?:via\s+UPI).*?(?:to|from)\s+([A-Z0-9\s@.-]+)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[0].toLowerCase().includes('debit') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[2].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * IDFC First Bank patterns.
 */
const idfcPatterns: SmsPattern[] = [
  {
    bank: 'IDFC First Bank',
    senderIds: ['IDFCFB'],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[2].toLowerCase().includes('debit') || match[2].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * Generic fallback pattern for any bank.
 * This catches common transaction SMS formats.
 */
const genericPatterns: SmsPattern[] = [
  {
    bank: 'Generic',
    senderIds: [],
    pattern: /(?:Rs\.?|INR)\s*([\d,]+\.?\d*)\s*(debited|credited|spent|received|withdrawn|deposited).*?(?:at|to|from)\s+([A-Z0-9\s&.-]+?)(?:\s+on|\.|Avl|Info)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const typeStr = match[2].toLowerCase();
      const type = typeStr.includes('debit') || typeStr.includes('spent') || typeStr.includes('withdrawn') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[3].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
  {
    bank: 'Generic',
    senderIds: [],
    pattern: /(?:Debited|Credited|Spent|Received)\s+(?:Rs\.?|INR)\s*([\d,]+\.?\d*).*?(?:to|from|at)\s+([A-Z0-9\s@.-]+)/i,
    extractor: (match) => {
      const amount = parseIndianAmount(match[1]);
      const type = match[0].toLowerCase().includes('debit') || match[0].toLowerCase().includes('spent') ? 'DEBIT' : 'CREDIT';
      const merchantRaw = match[2].trim();
      
      return { amount: amount ?? undefined, type, merchantRaw };
    },
  },
];

/**
 * All patterns combined.
 */
export const allPatterns: SmsPattern[] = [
  ...hdfcPatterns,
  ...sbiPatterns,
  ...iciciPatterns,
  ...axisPatterns,
  ...kotakPatterns,
  ...pnbPatterns,
  ...canaraPatterns,
  ...bobPatterns,
  ...indusindPatterns,
  ...yesBankPatterns,
  ...idfcPatterns,
  ...genericPatterns,
];

/**
 * Extract additional fields from SMS body.
 */
export function extractAdditionalFields(body: string): Partial<ParsedSmsFields> {
  const accountLast4 = extractAccountLast4(body);
  const transactionRef = extractTransactionRef(body);
  const upiId = extractUpiId(body);
  const date = extractDate(body);

  // Extract balance if present
  let balance: number | undefined;
  const balanceMatch = body.match(/(?:Avl\.?\s*Bal|Available\s*Balance|Bal)[:\s]+(?:Rs\.?|INR)?\s*([\d,]+\.?\d*)/i);
  if (balanceMatch) {
    balance = parseIndianAmount(balanceMatch[1]) ?? undefined;
  }

  return {
    accountLast4,
    transactionRef,
    upiId,
    date,
    balance,
  };
}
