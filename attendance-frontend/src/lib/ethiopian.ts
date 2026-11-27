/**
 * Gregorian -> Ethiopian (E.C.) calendar conversion via Julian Day Number.
 * Self-contained so it can be tested without any app imports.
 */

export const ETHIOPIAN_MONTHS = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miazia',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume',
] as const;

export interface EthiopianDate {
  year: number;
  /** 1-13 */
  month: number;
  day: number;
  monthName: string;
}

const ETHIOPIAN_EPOCH_JDN = 1723856;

export function gregorianToEthiopian(year: number, month: number, day: number): EthiopianDate {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jdn =
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  const since = jdn - ETHIOPIAN_EPOCH_JDN;
  const r = since % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);

  const ethYear = 4 * Math.floor(since / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  const ethMonth = Math.floor(n / 30) + 1;
  const ethDay = (n % 30) + 1;

  return {
    year: ethYear,
    month: ethMonth,
    day: ethDay,
    monthName: ETHIOPIAN_MONTHS[ethMonth - 1] ?? 'Pagume',
  };
}
