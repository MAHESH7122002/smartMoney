/**
 * Transaction type.
 */
export type TransactionType = 'DEBIT' | 'CREDIT';

/**
 * Parsed SMS fields.
 */
export interface ParsedSmsFields {
  amount: number; // In paise (integer)
  type: TransactionType;
  merchantRaw: string;
  accountLast4?: string;
  balance?: number; // In paise (integer)
  transactionRef?: string;
  upiId?: string;
  date?: Date;
}

/**
 * SMS parse result.
 */
export interface SmsParseResult {
  success: boolean;
  confidence: number; // 0.0 to 1.0
  fields?: ParsedSmsFields;
  bank?: string;
  error?: string;
}

/**
 * Pattern extractor function.
 */
export type PatternExtractor = (match: RegExpMatchArray) => Partial<ParsedSmsFields>;

/**
 * SMS pattern definition.
 */
export interface SmsPattern {
  bank: string;
  senderIds: string[];
  pattern: RegExp;
  extractor: PatternExtractor;
}
