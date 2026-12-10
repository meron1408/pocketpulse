export const EXPENSE_CATEGORIES = [
  {
    id: 'housing',
    labelEn: 'Rent & Dormitory',
    labelAm: 'የቤት ኪራይ',
    icon: 'Home',
    color: '#1e3a8a', // navy / blue-900
    bgClass: 'bg-blue-950/5 text-[#0b1d45] border-blue-900/20',
    badgeColor: 'bg-[#0b1d45]',
    defaultBudget: 4500,
  },
  {
    id: 'utilities',
    labelEn: 'Utilities (Water, Power, Waste)',
    labelAm: 'መብራት፣ ውሃ እና ቆሻሻ',
    icon: 'Sparkles',
    color: '#1d4ed8', // blue-700
    bgClass: 'bg-blue-50 text-blue-900 border-blue-200',
    badgeColor: 'bg-blue-700',
    defaultBudget: 600,
  },
  {
    id: 'groceries',
    labelEn: 'Groceries & Food Supplies',
    labelAm: 'ምግብ እና የቤት ፍጆታ',
    icon: 'ShoppingCart',
    color: '#047857', // emerald-700
    bgClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    badgeColor: 'bg-emerald-700',
    defaultBudget: 3500,
  },
  {
    id: 'transport',
    labelEn: 'Transport (Taxi, Bus, Ride)',
    labelAm: 'ትራንስፖርት (ታክሲ፣ አውቶቡስ፣ ባቡር)',
    icon: 'Bus',
    color: '#2563eb', // blue-600
    bgClass: 'bg-sky-50 text-sky-900 border-sky-200',
    badgeColor: 'bg-blue-600',
    defaultBudget: 1200,
  },
  {
    id: 'education',
    labelEn: 'School & University Costs',
    labelAm: 'የትምህርት እና ዩኒቨርሲቲ ወጪ',
    icon: 'GraduationCap',
    color: '#3730a3', // indigo-800
    bgClass: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    badgeColor: 'bg-indigo-800',
    defaultBudget: 1500,
  },
  {
    id: 'mobile_data',
    labelEn: 'Mobile Data & WiFi',
    labelAm: 'የሞባይል ዳታ እና ኢንተርኔት',
    icon: 'Laptop',
    color: '#0369a1', // sky-700
    bgClass: 'bg-sky-50 text-sky-900 border-sky-200',
    badgeColor: 'bg-sky-700',
    defaultBudget: 650,
  },
  {
    id: 'airtime',
    labelEn: 'Airtime & Phone Recharge',
    labelAm: 'የስልክ ካርድ እና አየር ሰዓት',
    icon: 'Coins',
    color: '#be185d', // pink-700
    bgClass: 'bg-pink-50 text-pink-900 border-pink-200',
    badgeColor: 'bg-pink-700',
    defaultBudget: 350,
  },
  {
    id: 'medical',
    labelEn: 'Healthcare & Medicine',
    labelAm: 'የህክምና እና መድኃኒት',
    icon: 'HeartPulse',
    color: '#0f766e', // teal-700
    bgClass: 'bg-teal-50 text-teal-900 border-teal-200',
    badgeColor: 'bg-teal-700',
    defaultBudget: 800,
  },
  {
    id: 'family_support',
    labelEn: 'Family Support & Iddir',
    labelAm: 'የቤተሰብ ድጋፍ እና እድር',
    icon: 'Users',
    color: '#c2410c', // orange-700
    bgClass: 'bg-orange-50 text-orange-900 border-orange-200',
    badgeColor: 'bg-orange-700',
    defaultBudget: 2000,
  },
  {
    id: 'savings',
    labelEn: 'Equb & Personal Savings',
    labelAm: 'ቁጠባ እና እቁብ',
    icon: 'Award',
    color: '#15803d', // green-700
    bgClass: 'bg-green-50 text-green-900 border-green-200',
    badgeColor: 'bg-green-700',
    defaultBudget: 2500,
  },
  {
    id: 'personal',
    labelEn: 'Clothing & Personal Care',
    labelAm: 'የግል እና አልባሳት',
    icon: 'ShoppingBag',
    color: '#4338ca', // indigo-700
    bgClass: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    badgeColor: 'bg-indigo-700',
    defaultBudget: 1000,
  },
  {
    id: 'other_expense',
    labelEn: 'Miscellaneous & Emergency',
    labelAm: 'የተለያዩ እና ድንገተኛ ወጪዎች',
    icon: 'Tag',
    color: '#475569', // slate-600
    bgClass: 'bg-slate-100 text-slate-800 border-slate-300',
    badgeColor: 'bg-slate-600',
    defaultBudget: 500,
  },
];

export const INCOME_CATEGORIES = [
  {
    id: 'salary',
    labelEn: 'Monthly Salary & Wage',
    labelAm: 'የወር ደመወዝ',
    icon: 'Briefcase',
    color: '#047857',
    bgClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    badgeColor: 'bg-emerald-700',
  },
  {
    id: 'freelance',
    labelEn: 'Freelance, Gig & Business',
    labelAm: 'ተጨማሪ ስራ እና ንግድ',
    icon: 'Code2',
    color: '#1e3a8a',
    bgClass: 'bg-blue-950/5 text-[#0b1d45] border-blue-900/20',
    badgeColor: 'bg-[#0b1d45]',
  },
  {
    id: 'remittance',
    labelEn: 'Remittance & Family Support',
    labelAm: 'ሃዋላ እና የቤተሰብ ድጋፍ',
    icon: 'Users',
    color: '#1d4ed8',
    bgClass: 'bg-blue-50 text-blue-900 border-blue-200',
    badgeColor: 'bg-blue-700',
  },
  {
    id: 'rental_income',
    labelEn: 'Rental & Asset Inflow',
    labelAm: 'የትርፍ እና የኪራይ ገቢ',
    icon: 'Home',
    color: '#0369a1',
    bgClass: 'bg-sky-50 text-sky-900 border-sky-200',
    badgeColor: 'bg-sky-700',
  },
  {
    id: 'other_income',
    labelEn: 'Other Receipts & Refunds',
    labelAm: 'ሌላ ገቢ እና ተመላሽ',
    icon: 'Coins',
    color: '#475569',
    bgClass: 'bg-slate-100 text-slate-800 border-slate-300',
    badgeColor: 'bg-slate-600',
  },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const ETHIOPIAN_PAYMENT_METHODS = [
  { id: 'telebirr', labelEn: 'Telebirr (ቴሌብር)', labelAm: 'ቴሌብር (Telebirr)' },
  { id: 'cbe_birr', labelEn: 'CBE Birr & Mobile Banking', labelAm: 'ሲቢኢ ብር / የሞባይል ባንኪንግ' },
  { id: 'bank_transfer', labelEn: 'Bank Transfer (Awash/Dashen/BoA)', labelAm: 'የባንክ ሂሳብ ዝውውር' },
  { id: 'cash', labelEn: 'Cash on Hand', labelAm: 'በጥሬ ገንዘብ' },
  { id: 'equb', labelEn: 'Equb Contribution', labelAm: 'የእቁብ መዋጮ' },
];

export function getCategoryById(id, lang = 'am') {
  const match = ALL_CATEGORIES.find((c) => c.id === id);
  if (!match) {
    return {
      id: id || 'unknown',
      label: id || 'ሌላ / Other',
      labelEn: id || 'Other',
      labelAm: id || 'ሌላ',
      icon: 'Tag',
      color: '#475569',
      bgClass: 'bg-slate-100 text-slate-800 border-slate-300',
      badgeColor: 'bg-slate-600',
    };
  }

  return {
    ...match,
    label: lang === 'am' ? match.labelAm : match.labelEn,
  };
}
