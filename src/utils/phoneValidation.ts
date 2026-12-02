/**
 * Normalizes and validates Zambian mobile numbers when the UI already provides the +260 prefix.
 * Strips whitespace/punctuation, optional +260/260 country code, and optional trunk '0'.
 */
export function normalizeZambianMobileDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('260') && digits.length >= 12) {
    digits = digits.slice(3);
  }
  if (digits.startsWith('0') && digits.length === 10) {
    digits = digits.slice(1);
  }
  return digits;
}

export function isValidZambianMobileDigits(normalizedDigits: string): boolean {
  // Valid Zambian 9-digit mobile prefixes: 9x (95/96/97), 7x (75/76/77), 5x (55/56/57)
  return /^[579]\d{8}$/.test(normalizedDigits);
}

export function formatZambianLocalDigits(normalizedDigits: string): string {
  if (normalizedDigits.length !== 9) return normalizedDigits;
  return normalizedDigits.replace(/(\d{2})(\d{3})(\d{4})/, '$1 $2 $3');
}
