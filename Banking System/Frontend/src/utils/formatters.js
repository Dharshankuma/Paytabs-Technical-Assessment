const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount) {
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) {
    return inrFormatter.format(0);
  }
  return inrFormatter.format(numeric);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatTransactionType(type) {
  if (!type) return '—';
  const normalized = String(type).toLowerCase();
  if (normalized === 'topup') return 'Top Up';
  if (normalized === 'withdraw') return 'Withdraw';
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function maskCardNumber(cardNumber) {
  if (!cardNumber) return '•••• •••• •••• ••••';
  const cleaned = String(cardNumber).replace(/\s+/g, '');
  if (cleaned.includes('*') || cleaned.includes('•')) {
    return cleaned;
  }
  const last4 = cleaned.slice(-4);
  return `•••• •••• •••• ${last4}`;
}

export function getRoleHomeRoute(role) {
  if (role === 'SUPER_ADMIN') return '/admin/overview';
  if (role === 'CUSTOMER') return '/customer/overview';
  return '/login';
}

export function extractErrorMessage(error, fallback = 'An unexpected error occurred. Please try again.') {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  const responseData = error?.response?.data;
  if (responseData) {
    if (typeof responseData === 'string') return responseData;
    if (responseData.message) return responseData.message;
    if (responseData.error) return responseData.error;
  }
  if (error.message) return error.message;
  return fallback;
}
