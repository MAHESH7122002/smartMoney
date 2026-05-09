export interface ParsedSMS {
  amount: number; // in paise
  type: 'debit' | 'credit';
  merchantName?: string;
  accountNumber?: string;
  balance?: number; // in paise
  bankName: string;
  confidence: number;
}

function parseAmount(amountStr: string): number {
  const cleaned = amountStr.replace(/,/g, '');
  const rupees = parseFloat(cleaned);
  return Math.round(rupees * 100); // Convert to paise
}

interface BankPattern {
  bankName: string;
  senderIds: string[];
  debitPattern: RegExp;
  creditPattern: RegExp;
  amountPattern: RegExp;
  balancePattern: RegExp;
  merchantPattern?: RegExp;
  accountPattern?: RegExp;
}

const BANK_PATTERNS: BankPattern[] = [
  {
    bankName: 'HDFC Bank',
    senderIds: ['HDFCBK', 'HDFC'],
    debitPattern: /debited|withdrawn|spent|paid/i,
    creditPattern: /credited|received|deposited/i,
    amountPattern: /(?:rs\.?|inr)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
    balancePattern: /(?:bal|balance|avl\.?bal).*?(?:rs\.?|inr)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
    merchantPattern: /(?:at|to)\s+([A-Z][A-Z0-9\s&-]+?)(?:\s+on|\s+\d)/i,
    accountPattern: /a\/c\s*(?:no\.?)?\s*[xX*]+(\d{4})/i,
  },
];

export function parseSMS(smsText: string, senderId: string): ParsedSMS | null {
  const pattern = BANK_PATTERNS.find((p) =>
    p.senderIds.some((id) => senderId.toUpperCase().includes(id))
  );

  if (!pattern) {
    return null;
  }

  const amountMatch = smsText.match(pattern.amountPattern);
  if (!amountMatch || !amountMatch[1]) {
    return null;
  }

  const amount = parseAmount(amountMatch[1]);
  const isDebit = pattern.debitPattern.test(smsText);
  const isCredit = pattern.creditPattern.test(smsText);

  if (!isDebit && !isCredit) {
    return null;
  }

  const type: 'debit' | 'credit' = isDebit ? 'debit' : 'credit';

  let merchantName: string | undefined;
  if (pattern.merchantPattern) {
    const merchantMatch = smsText.match(pattern.merchantPattern);
    if (merchantMatch && merchantMatch[1]) {
      merchantName = merchantMatch[1].trim();
    }
  }

  let accountNumber: string | undefined;
  if (pattern.accountPattern) {
    const accountMatch = smsText.match(pattern.accountPattern);
    if (accountMatch && accountMatch[1]) {
      accountNumber = accountMatch[1];
    }
  }

  let balance: number | undefined;
  const balanceMatch = smsText.match(pattern.balancePattern);
  if (balanceMatch && balanceMatch[1]) {
    balance = parseAmount(balanceMatch[1]);
  }

  return {
    amount,
    type,
    merchantName,
    accountNumber,
    balance,
    bankName: pattern.bankName,
    confidence: 0.9,
  };
}
