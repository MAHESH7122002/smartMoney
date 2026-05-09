/**
 * Currency conversion utilities.
 * All amounts stored in database as integer paise (1 INR = 100 paise).
 */

/**
 * Convert rupees to paise.
 * @param rupees - Amount in rupees (can have decimals)
 * @returns Amount in paise (integer)
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Convert paise to rupees.
 * @param paise - Amount in paise (integer)
 * @returns Amount in rupees (with decimals)
 */
export function paiseToRupees(paise: number): number {
  return paise / 100;
}

/**
 * Format amount in paise as Indian Rupee string.
 * @param paise - Amount in paise (integer)
 * @returns Formatted string (e.g., "₹ 1,23,456.00")
 */
export function formatINR(paise: number): string {
  const rupees = paiseToRupees(paise);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

/**
 * Format amount in paise as compact Indian Rupee string.
 * Uses L (lakh) and Cr (crore) abbreviations.
 * @param paise - Amount in paise (integer)
 * @returns Formatted string (e.g., "₹ 1.2L", "₹ 1.5Cr")
 */
export function formatINRCompact(paise: number): string {
  const rupees = paiseToRupees(paise);

  if (rupees >= 10000000) {
    // 1 Crore or more
    return `₹ ${(rupees / 10000000).toFixed(1)}Cr`;
  } else if (rupees >= 100000) {
    // 1 Lakh or more
    return `₹ ${(rupees / 100000).toFixed(1)}L`;
  } else {
    return formatINR(paise);
  }
}
