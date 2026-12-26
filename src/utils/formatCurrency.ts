import type { CurrencyCode, CurrencyOption } from '@/types';

export const DEFAULT_CURRENCY: CurrencyCode = 'INR';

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
 * Formats a numeric amount into a localized currency string.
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
