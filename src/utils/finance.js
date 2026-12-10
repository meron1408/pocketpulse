export const SUPPORTED_CURRENCIES = [
  { code: 'ETB', symbol: 'ብር', symbolEn: 'Br', labelAm: 'የኢትዮጵያ ብር (ETB / ብር)', labelEn: 'ETB (Br) - Ethiopian Birr' },
  { code: 'USD', symbol: '$', symbolEn: '$', labelAm: 'የአሜሪካ ዶላር (USD / $)', labelEn: 'USD ($) - US Dollar' },
  { code: 'EUR', symbol: '€', symbolEn: '€', labelAm: 'ዩሮ (EUR / €)', labelEn: 'EUR (€) - Euro' },
  { code: 'GBP', symbol: '£', symbolEn: '£', labelAm: 'የእንግሊዝ ፓውንድ (GBP / £)', labelEn: 'GBP (£) - British Pound' },
];

/**
 * Accurately round floating point numbers to 2 decimal places
 */
export function roundDecimal(amount) {
  const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Formats a monetary amount for Ethiopia (ETB / ብር default) or other display currencies.
 * Explicitly format-only: does not alter underlying numerical values.
 */
export function formatCurrency(amount, currencyCode = 'ETB', lang = 'am') {
  const numeric = roundDecimal(amount);
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(numeric));

  const sign = numeric < 0 ? '-' : '';

  if (currencyCode === 'ETB') {
    if (lang === 'am') {
      return `${sign}${formattedNumber} ብር`;
    }
    return `${sign}Br ${formattedNumber}`;
  }

  const curr = SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) || SUPPORTED_CURRENCIES[0];
  const sym = lang === 'am' ? curr.symbol : curr.symbolEn;
  return `${sign}${sym}${formattedNumber}`;
}

export const AMHARIC_MONTH_NAMES = [
  'ጃንዋሪ (ጥር)',
  'ፌብሩዋሪ (የካቲት)',
  'ማርች (መጋቢት)',
  'ኤፕሪል (ሚያዚያ)',
  'ሜይ (ግንቦት)',
  'ጁን (ሰኔ)',
  'ጁላይ (ሐምሌ)',
  'ኦገስት (ነሐሴ)',
  'ሴፕቴምበር (መስከረም)',
  'ኦክቶበር (ጥቅምት)',
  'ኖቬምበር (ኅዳር)',
  'ዲሴምበር (ታኅሣሥ)',
];

export const ENGLISH_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function getMonthName(monthKey, lang = 'am') {
  if (!monthKey || monthKey === 'all') {
    return lang === 'am' ? 'ሁሉንም ጊዜ' : 'All Time';
  }

  try {
    const [yearStr, monthStr] = monthKey.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);
    if (isNaN(year) || isNaN(month) || month < 1 || month > 12) return monthKey;

    if (lang === 'am') {
      return `${AMHARIC_MONTH_NAMES[month - 1]} ${year}`;
    }
    return `${ENGLISH_MONTH_NAMES[month - 1]} ${year}`;
  } catch {
    return monthKey;
  }
}

export function getCurrentMonthKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function shiftMonthKey(monthKey, delta) {
  if (!monthKey || monthKey === 'all') return getCurrentMonthKey();
  const [yearStr, monthStr] = monthKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);

  // Safe month shifting using Date constructor day 1 to avoid leap year / 31-day overflow
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  const newYear = d.getUTCFullYear();
  const newMonth = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${newYear}-${newMonth}`;
}

export function formatDateDisplay(dateStr, lang = 'am') {
  if (!dateStr) return '';
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const dateObj = new Date(Date.UTC(year, month - 1, day));
    const now = new Date();
    const todayUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

    const diffDays = Math.round((todayUTC - dateObj) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return lang === 'am' ? 'ዛሬ' : 'Today';
    if (diffDays === 1) return lang === 'am' ? 'ትናንት' : 'Yesterday';

    if (lang === 'am') {
      const amMonth = AMHARIC_MONTH_NAMES[month - 1].split(' ')[1] || AMHARIC_MONTH_NAMES[month - 1];
      return `${amMonth} ${day}፣ ${year}`;
    }

    return dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: year !== now.getFullYear() ? 'numeric' : undefined,
      timeZone: 'UTC',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Versioned Backup Schema & Validation (Schema Version 2)
 */
export function exportBackupJSON(transactions, budgets, currency = 'ETB', lang = 'am') {
  const payload = {
    appName: 'PocketPulse',
    schemaVersion: 2,
    exportDate: new Date().toISOString(),
    currency,
    language: lang,
    budgets,
    transactions,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pocketpulse_backup_ethiopia_${getCurrentMonthKey()}_v2.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function validateBackupData(data) {
  if (!data || typeof data !== 'object') {
    return { isValid: false, error: 'የJSON ፋይሉ ትክክለኛ አይደለም (Invalid JSON object)' };
  }

  // Support Schema v2 and legacy v1
  const isV2 = data.schemaVersion === 2;
  const isV1 = data.appName === 'PocketPulse' && !data.schemaVersion;

  if (!isV2 && !isV1) {
    return {
      isValid: false,
      error: 'የማይታወቅ የፋይል ቅርጸት ነው (Unknown backup schema version. Expected PocketPulse v2 backup)',
    };
  }

  if (!Array.isArray(data.transactions)) {
    return { isValid: false, error: 'የግብይቶች ዝርዝር የለውም (Transactions array is missing or invalid)' };
  }

  if (!Array.isArray(data.budgets)) {
    return { isValid: false, error: 'የበጀት ዝርዝር የለውም (Budgets array is missing or invalid)' };
  }

  // Validate each transaction item structure
  for (let i = 0; i < data.transactions.length; i++) {
    const t = data.transactions[i];
    if (!t || typeof t !== 'object') {
      return { isValid: false, error: `ግብይት #${i + 1} ልክ አይደለም (Invalid transaction record at index ${i})` };
    }
    if (!t.title || typeof t.title !== 'string') {
      return { isValid: false, error: `ግብይት #${i + 1} ርዕስ የለውም (Missing title in transaction #${i + 1})` };
    }
    if (t.type !== 'income' && t.type !== 'expense') {
      return { isValid: false, error: `ግብይት #${i + 1} አይነት ልክ አይደለም (Invalid type in transaction #${i + 1})` };
    }
    if (typeof t.amount !== 'number' || isNaN(t.amount) || t.amount <= 0) {
      return { isValid: false, error: `ግብይት #${i + 1} የገንዘብ መጠን ልክ አይደለም (Invalid amount in transaction #${i + 1})` };
    }
    if (!t.date || !/^\d{4}-\d{2}-\d{2}$/.test(t.date)) {
      return { isValid: false, error: `ግብይት #${i + 1} የቀን አጻጻፍ ልክ አይደለም (Invalid date format YYYY-MM-DD in #${i + 1})` };
    }
  }

  // Validate budgets array
  for (let i = 0; i < data.budgets.length; i++) {
    const b = data.budgets[i];
    if (!b || typeof b !== 'object' || !b.categoryId) {
      return { isValid: false, error: `በጀት #${i + 1} ምድብ የለውም (Invalid budget entry at index ${i})` };
    }
    if (typeof b.amount !== 'number' || isNaN(b.amount) || b.amount < 0) {
      return { isValid: false, error: `በጀት #${i + 1} መጠን ልክ አይደለም (Invalid budget amount at index ${i})` };
    }
  }

  return {
    isValid: true,
    data: {
      transactions: data.transactions.map((t) => ({
        ...t,
        amount: roundDecimal(t.amount),
      })),
      budgets: data.budgets.map((b) => ({
        ...b,
        amount: roundDecimal(b.amount),
      })),
      currency: data.currency || 'ETB',
    },
  };
}

export function exportToCSV(transactions, lang = 'am') {
  const headers =
    lang === 'am'
      ? ['መለያ', 'ቀን', 'አይነት', 'የወጪ ምድብ', 'መጠን (ብር)', 'ዝርዝር / ተቀባይ', 'የክፍያ ዘዴ', 'ማስታወሻ']
      : ['ID', 'Date', 'Type', 'Category', 'Amount', 'Title', 'Payment Method', 'Notes'];

  const rows = transactions.map((t) => [
    `"${t.id}"`,
    `"${t.date}"`,
    `"${t.type}"`,
    `"${t.categoryId}"`,
    roundDecimal(t.amount).toFixed(2),
    `"${(t.title || '').replace(/"/g, '""')}"`,
    `"${(t.paymentMethod || '').replace(/"/g, '""')}"`,
    `"${(t.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pocketpulse_ethiopia_ledger_${getCurrentMonthKey()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
