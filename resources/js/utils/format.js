export const CURRENCIES = [
  { code: 'IDR', symbol: 'Rp', label: 'IDR — Indonesian Rupiah' },
  { code: 'USD', symbol: '$', label: 'USD — US Dollar' },
  { code: 'SGD', symbol: 'S$', label: 'SGD — Singapore Dollar' },
  { code: 'MYR', symbol: 'RM', label: 'MYR — Malaysian Ringgit' },
  { code: 'EUR', symbol: '€', label: 'EUR — Euro' },
  { code: 'GBP', symbol: '£', label: 'GBP — British Pound' },
  { code: 'AUD', symbol: 'A$', label: 'AUD — Australian Dollar' },
  { code: 'JPY', symbol: '¥', label: 'JPY — Japanese Yen' },
];

export function currencySymbol(currency) {
  return (CURRENCIES.find(c => c.code === currency) || CURRENCIES[0]).symbol;
}

export function formatMoney(cents, currency = 'IDR') {
  const code = CURRENCIES.some(c => c.code === currency) ? currency : 'IDR';
  const amount = Math.round((Number(cents) || 0) / 100).toLocaleString('id-ID');
  return `${currencySymbol(code)} ${amount}`;
}

export function formatRupiah(cents) {
  return formatMoney(cents, 'IDR');
}

// Equivalent of Laravel's asset('storage/' . $path); legacy /uploads and external URLs pass through.
export function imageUrl(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('/')) return path;
  return `/storage/${path}`;
}

export function getDiscount(listing) {
  const original = Number(listing?.original_price_cents) || 0;
  const price = Number(listing?.price_cents) || 0;
  if (original > price && original > 0) {
    return {
      percent: Math.round(((original - price) / original) * 100),
      savings: original - price,
    };
  }
  return null;
}
