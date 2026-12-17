/* Ethiopian calendar helpers.
   Ethiopia uses UTC+3 all year and has no daylight saving time. */

export interface EthiopianDate {
  year: number;
  month: number;
  day: number;
}

export interface GregorianDate {
  year: number;
  month: number;
  day: number;
}

export interface EthiopianMonthInfo {
  year: number;
  month: number;
  key: string;
  name: string;
  nameAm: string;
  startJdn: number;
  endJdn: number;
  start: GregorianDate;
  end: GregorianDate;
}

export const ETHIOPIAN_MONTHS: { en: string; am: string }[] = [
  { en: 'Meskerem', am: 'መስከረም' },
  { en: 'Tikimt', am: 'ጥቅምት' },
  { en: 'Hidar', am: 'ኅዳር' },
  { en: 'Tahsas', am: 'ታኅሣሥ' },
  { en: 'Tir', am: 'ጥር' },
  { en: 'Yekatit', am: 'የካቲት' },
  { en: 'Megabit', am: 'መጋቢት' },
  { en: 'Miazia', am: 'ሚያዝያ' },
  { en: 'Ginbot', am: 'ግንቦት' },
  { en: 'Sene', am: 'ሰኔ' },
  { en: 'Hamle', am: 'ሐምሌ' },
  { en: 'Nehase', am: 'ነሐሴ' },
  { en: 'Pagume', am: 'ጳጉሜ' },
];

const ETHIOPIC_EPOCH_JDN = 1723856;
const ADDIS_ABABA_OFFSET_MS = 3 * 60 * 60 * 1000;
const MS_PER_DAY = 86400000;

const GREGORIAN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function parseDateValue(value: string | number | Date): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  let text = String(value || '').trim();
  if (!text) return null;
  if (/^\d{4}-\d{2}-\d{2} \d/.test(text)) {
    text = text.replace(' ', 'T');
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(text)) {
    text += 'Z';
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day
    + Math.floor((153 * m + 2) / 5)
    + 365 * y
    + Math.floor(y / 4)
    - Math.floor(y / 100)
    + Math.floor(y / 400)
    - 32045
  );
}

export function jdnToGregorian(jdn: number): GregorianDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

export function dateToJdn(value: string | number | Date): number | null {
  const date = parseDateValue(value);
  if (!date) return null;
  // Shift to Ethiopia time (UTC+3) so the calendar day matches Addis Ababa.
  const ethiopiaTime = new Date(date.getTime() + ADDIS_ABABA_OFFSET_MS);
  return gregorianToJdn(
    ethiopiaTime.getUTCFullYear(),
    ethiopiaTime.getUTCMonth() + 1,
    ethiopiaTime.getUTCDate()
  );
}

export function ethiopianYearLength(year: number): number {
  return ((year % 4) + 4) % 4 === 3 ? 366 : 365;
}

export function ethiopianYearStartJdn(year: number): number {
  return ETHIOPIC_EPOCH_JDN + 1461 * Math.floor(year / 4) + 365 * (year % 4);
}

export function ethiopianToJdn(year: number, month: number, day: number): number {
  return ethiopianYearStartJdn(year) + 30 * (month - 1) + (day - 1);
}

export function jdnToEthiopian(jdn: number): EthiopianDate {
  let year = 4 * Math.floor((jdn - ETHIOPIC_EPOCH_JDN) / 1461);
  while (ethiopianYearStartJdn(year + 1) <= jdn) year++;
  while (ethiopianYearStartJdn(year) > jdn) year--;
  const dayOfYear = jdn - ethiopianYearStartJdn(year);
  const month = Math.min(13, Math.floor(dayOfYear / 30) + 1);
  const day = month === 13 ? dayOfYear - 360 + 1 : (dayOfYear % 30) + 1;
  return { year, month, day };
}

export function dateToEthiopian(value: string | number | Date): EthiopianDate | null {
  const jdn = dateToJdn(value);
  return jdn === null ? null : jdnToEthiopian(jdn);
}

export function ethiopianMonthKey(value: string | number | Date): string | null {
  const eth = dateToEthiopian(value);
  return eth ? `${eth.year}-${eth.month}` : null;
}

export function formatGregorianShort(date: GregorianDate): string {
  return `${GREGORIAN_MONTHS_SHORT[date.month - 1]} ${date.day}`;
}

export function getEthiopianMonthInfo(year: number, month: number): EthiopianMonthInfo {
  const startJdn = ethiopianToJdn(year, month, 1);
  const monthLength = month === 13 ? ethiopianYearLength(year) - 360 : 30;
  const endJdn = startJdn + monthLength - 1;
  const names = ETHIOPIAN_MONTHS[month - 1] || ETHIOPIAN_MONTHS[0];
  return {
    year,
    month,
    key: `${year}-${month}`,
    name: names.en,
    nameAm: names.am,
    startJdn,
    endJdn,
    start: jdnToGregorian(startJdn),
    end: jdnToGregorian(endJdn),
  };
}

export function ethiopianMonthName(month: number): string {
  return ETHIOPIAN_MONTHS[month - 1]?.en || '';
}

export function ethiopianMonthNameAm(month: number): string {
  return ETHIOPIAN_MONTHS[month - 1]?.am || '';
}

export function formatEthiopianDate(value: string | number | Date): string {
  const eth = dateToEthiopian(value);
  if (!eth) return '';
  return `${ethiopianMonthName(eth.month)} ${eth.day}, ${eth.year} EC`;
}

export function ethiopianAndGregorianDateLabel(value: string | number | Date): string {
  const jdn = dateToJdn(value);
  if (jdn === null) return '';
  const eth = jdnToEthiopian(jdn);
  const greg = jdnToGregorian(jdn);
  return `${ethiopianMonthName(eth.month)} ${eth.day}, ${eth.year} EC (${formatGregorianShort(greg)}, ${greg.year})`;
}

export function daysBetweenJdn(fromJdn: number, toJdn: number): number {
  return Math.round((toJdn - fromJdn) / MS_PER_DAY);
}
