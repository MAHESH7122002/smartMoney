/**
 * Utility functions for SMS parsing.
 */

/**
 * Parse Indian number format with lakhs notation.
 * Handles: 1,23,456.78 or 123456.78 or 1,234.56
 * Returns amount in paise (integer).
 */
export function parseIndianAmount(amountStr: string): number | null {
  // Remove currency symbols and whitespace
  const cleaned = amountStr
    .replace(/[₹$,\s]/g, '')
    .trim();

  // Match decimal number
  const match = cleaned.match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) return null;

  const rupees = parseInt(match[1], 10);
  const paise = match[2] ? parseInt(match[2].padEnd(2, '0'), 10) : 0;

  return rupees * 100 + paise;
}

/**
 * Extract date from SMS body.
 * Handles formats: DD-MM-YY, DD/MM/YY, DD-MM-YYYY, DD/MM/YYYY, DD-MMM-YY
 */
export function extractDate(body: string): Date | undefined {
  // Try DD-MM-YY or DD/MM/YY format
  const dateMatch1 = body.match(/(\d{2})[-/](\d{2})[-/](\d{2,4})/);
  if (dateMatch1) {
    const day = parseInt(dateMatch1[1], 10);
    const month = parseInt(dateMatch1[2], 10) - 1; // 0-indexed
    let year = parseInt(dateMatch1[3], 10);
    
    // Handle 2-digit year
    if (year < 100) {
      year += year < 50 ? 2000 : 1900;
    }
    
    return new Date(year, month, day);
  }

  // Try DD-MMM-YY format (e.g., 15-Jan-24)
  const dateMatch2 = body.match(/(\d{2})-([A-Za-z]{3})-(\d{2,4})/);
  if (dateMatch2) {
    const day = parseInt(dateMatch2[1], 10);
    const monthStr = dateMatch2[2].toLowerCase();
    let year = parseInt(dateMatch2[3], 10);
    
    const months: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    };
    
    const month = months[monthStr];
    if (month === undefined) return undefined;
    
    if (year < 100) {
      year += year < 50 ? 2000 : 1900;
    }
    
    return new Date(year, month, day);
  }

  return undefined;
}

/**
 * Extract account last 4 digits.
 */
export function extractAccountLast4(body: string): string | undefined {
  // Match patterns like: A/c **1234, A/C XX1234, Card **1234, ending 1234
  const match = body.match(/(?:A\/[Cc]|Card|ending|last)\s*(?:\*\*|XX|x{2,4})(\d{4})/i);
  if (match) return match[1];

  // Match patterns like: A/c 1234
  const match2 = body.match(/(?:A\/[Cc]|Card)\s+(\d{4})\b/i);
  if (match2) return match2[1];

  return undefined;
}

/**
 * Extract transaction reference number.
 */
export function extractTransactionRef(body: string): string | undefined {
  // Match patterns like: Ref No 123456789, RefNo:123456789, Txn ID 123456
  const match = body.match(/(?:Ref(?:\s*No)?|Txn(?:\s*ID)?|Transaction\s*ID)[:\s]+([A-Z0-9]{6,})/i);
  return match ? match[1] : undefined;
}

/**
 * Extract UPI ID.
 */
export function extractUpiId(body: string): string | undefined {
  // Match UPI ID format: user@bank
  const match = body.match(/([a-z0-9._-]+@[a-z0-9]+)/i);
  if (match) return match[1];

  // Match patterns like "via UPI to merchant@ybl"
  const match2 = body.match(/(?:via\s+UPI|UPI).*?(?:to|from)\s+([a-z0-9._-]+@[a-z0-9]+)/i);
  if (match2) return match2[1];

  return undefined;
}

/**
 * Calculate confidence score based on extracted fields.
 */
export function calculateConfidence(fields: {
  amount?: number;
  type?: string;
  merchantRaw?: string;
  accountLast4?: string;
  balance?: number;
}): number {
  let score = 0;
  let maxScore = 0;

  // Amount is critical (40%)
  maxScore += 40;
  if (fields.amount !== undefined && fields.amount > 0) score += 40;

  // Type is critical (30%)
  maxScore += 30;
  if (fields.type) score += 30;

  // Merchant is important (20%)
  maxScore += 20;
  if (fields.merchantRaw && fields.merchantRaw.length > 0) score += 20;

  // Account and balance are nice-to-have (10% total)
  maxScore += 5;
  if (fields.accountLast4) score += 5;

  maxScore += 5;
  if (fields.balance !== undefined && fields.balance >= 0) score += 5;

  return maxScore > 0 ? score / maxScore : 0;
}
