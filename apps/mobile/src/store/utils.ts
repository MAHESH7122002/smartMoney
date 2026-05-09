export function paiseToRupees(paise: number): number {
  return paise / 100;
}

export function formatPaise(paise: number): string {
  // Uses Indian Rupee format, e.g., ₹1,234.56
  // Design system specifies a space after ₹, e.g., ₹ 1,234.56
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(paiseToRupees(paise));
  
  // Ensure the single space convention is followed
  return formatted.replace(/^(\D+)(\d)/, '$1 $2').replace('  ', ' ').trim();
}
