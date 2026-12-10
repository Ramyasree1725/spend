const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
};

export const formatMoney = (amount, currency = 'INR') => {
  const symbol = CURRENCY_SYMBOLS[currency] || '₹';
  const num = Number(amount || 0);
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return `${symbol}${num.toLocaleString(locale, { maximumFractionDigits: 0 })}`;
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export const formatDateShort = (dateValue) => {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const toDateInputValue = (dateValue = new Date()) => {
  const d = new Date(dateValue);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
};

export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelancing',
  'Business',
  'Part-time Work',
  'Other Income',
];

export const CATEGORY_COLORS = {
  Food: '#7C3AED',
  Travel: '#2563EB',
  Shopping: '#EC4899',
  Education: '#0EA5E9',
  Entertainment: '#F59E0B',
  Bills: '#10B981',
  Healthcare: '#EF4444',
  Other: '#64748B',
};
