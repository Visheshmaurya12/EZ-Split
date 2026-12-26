import type { CurrencyCode, CurrencyOption } from '@/types';

export const DEFAULT_CURRENCY: CurrencyCode = 'INR';
export const MAX_SAFE_PAISE = 1_000_000_000; // ₹1,00,00,000.00 upper bound

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyOption> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'Indian Rupee (INR)',
    locale: 'en-IN',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'US Dollar (USD)',
    locale: 'en-US',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'Euro (EUR)',
    locale: 'en-IE',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'British Pound (GBP)',
    locale: 'en-GB',
  },
};

/**
 * Formats a numeric rupee amount into a localized currency string.
 * Defaults to Indian Rupees (e.g., ₹1,250.00) using the Intl API when supported.
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode = DEFAULT_CURRENCY
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const config = SUPPORTED_CURRENCIES[currency] ?? SUPPORTED_CURRENCIES[DEFAULT_CURRENCY];

  if (typeof Intl !== 'undefined' && typeof Intl.NumberFormat === 'function') {
    try {
      return new Intl.NumberFormat(config.locale, {
        style: 'currency',
        currency: config.code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(safeAmount);
    } catch {
      // Fallback below if the runtime lacks full ICU locale support
    }
  }

  const absFormatted = Math.abs(safeAmount).toFixed(2);
  const sign = safeAmount < 0 ? '-' : '';
  return `${sign}${config.symbol}${absFormatted}`;
}

/**
 * Formats an integer paise amount directly to a currency string (e.g., 10050 -> ₹100.50).
 */
export function formatPaise(
  paise: number,
  currency: CurrencyCode = DEFAULT_CURRENCY
): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  return formatCurrency(safePaise / 100, currency);
}

/**
 * Parses a user-entered rupee string into integer paise without floating-point drift.
 * Accepts positive decimals with up to 2 decimal places.
 */
export function parseRupeesToPaise(rawInput: string): {
  ok: boolean;
  paise?: number;
  error?: string;
} {
  const cleaned = rawInput.trim().replace(/,/g, '');
  if (!cleaned) {
    return { ok: false, error: 'Expense amount is required.' };
  }

  if (cleaned.startsWith('-')) {
    return { ok: false, error: 'Amount must be greater than ₹0.00.' };
  }

  if (!/^\d+(\.\d+)?$/.test(cleaned)) {
    return { ok: false, error: 'Enter a valid numeric amount (e.g. 250 or 250.50).' };
  }

  const [wholePart, decimalPart = ''] = cleaned.split('.');
  if (decimalPart.length > 2) {
    return { ok: false, error: 'Amount can have at most two decimal places.' };
  }

  const rupees = Number.parseInt(wholePart, 10);
  const paddedDecimals = decimalPart.padEnd(2, '0');
  const paiseRemainder = Number.parseInt(paddedDecimals, 10);
  const totalPaise = rupees * 100 + paiseRemainder;

  if (!Number.isSafeInteger(totalPaise) || totalPaise > MAX_SAFE_PAISE) {
    return { ok: false, error: 'Amount exceeds the maximum supported limit.' };
  }

  if (totalPaise <= 0) {
    return { ok: false, error: 'Amount must be greater than ₹0.00.' };
  }

  return { ok: true, paise: totalPaise };
}
