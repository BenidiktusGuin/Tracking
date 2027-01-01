import type { Currency } from "../types/finance";

export const CURRENCIES: Currency[] = ["USD", "IDR", "EUR"];

const CURRENCY_LOCALES: Record<Currency, string> = {
  USD: "en-US",
  IDR: "id-ID",
  EUR: "en-IE",
};

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  IDR: "Rp",
  EUR: "€",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const currencyFormatters = new Map<Currency, Intl.NumberFormat>();
const compactFormatters = new Map<Currency, Intl.NumberFormat>();
const integerFormatters = new Map<Currency, Intl.NumberFormat>();

function getCurrencyFormatter(currency: Currency): Intl.NumberFormat {
  const cached = currencyFormatters.get(currency);
  if (cached) return cached;
  const formatter =
    currency === "IDR"
      ? new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
          style: "currency",
          currency,
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        })
      : new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
          style: "currency",
          currency,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  currencyFormatters.set(currency, formatter);
  return formatter;
}

function getCompactFormatter(currency: Currency): Intl.NumberFormat {
  const cached = compactFormatters.get(currency);
  if (cached) return cached;
  const formatter =
    currency === "IDR"
      ? new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
          notation: "compact",
          compactDisplay: "short",
          maximumFractionDigits: 1,
        })
      : new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
          style: "currency",
          currency,
          notation: "compact",
          compactDisplay: "short",
          maximumFractionDigits: 1,
        });
  compactFormatters.set(currency, formatter);
  return formatter;
}

function getIntegerFormatter(currency: Currency): Intl.NumberFormat {
  const cached = integerFormatters.get(currency);
  if (cached) return cached;
  const formatter = new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    maximumFractionDigits: 0,
  });
  integerFormatters.set(currency, formatter);
  return formatter;
}

export function getCurrencySymbol(currency: Currency): string {
  return CURRENCY_SYMBOLS[currency];
}

export function formatNumber(value: number, currency: Currency = "USD"): string {
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency]).format(value);
}

export function formatCurrency(value: number, currency: Currency): string {
  return getCurrencyFormatter(currency).format(value);
}

export function formatCompact(value: number, currency: Currency): string {
  const formatted = getCompactFormatter(currency).format(value);
  return currency === "IDR" ? formatted.replace(/\s+/g, "") : formatted;
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function padYear(value: number): string {
  return Math.max(0, value).toString().padStart(4, "0");
}

function toValidDate(value: Date | string): Date | null {
  const date = typeof value === "string" ? new Date(value) : value;
  return Number.isNaN(date.getTime()) ? null : date;
}

const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_INPUT_PATTERN = /^\d{2}:\d{2}$/;

export function isValidDateInput(value: string): boolean {
  if (!DATE_INPUT_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function isValidTimeInput(value: string): boolean {
  if (!TIME_INPUT_PATTERN.test(value)) return false;
  const [hours, minutes] = value.split(":").map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

export function formatTimestamp(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toDateTimeLocal(value: Date | string): string {
  const date = toValidDate(value);
  if (!date) return "";
  return `${padYear(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

export function formatTime(value: string): string {
  const date = new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDateInput(value: Date | string): string {
  const date = toValidDate(value);
  if (!date) return "";
  return `${padYear(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatTimeInput(value: Date | string): string {
  const date = toValidDate(value);
  if (!date) return "";
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function mergeDateAndTime(dateValue: string, timeValue: string): string {
  if (!isValidDateInput(dateValue) || !isValidTimeInput(timeValue)) return new Date().toISOString();
  const [year, month, day] = dateValue.split("-").map(Number);
  const [hours, minutes] = timeValue.split(":").map(Number);
  const date = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

export function formatDateKey(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function formatDateHeading(value: Date | string, reference: Date = new Date()): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const diffDays = dayNumber(reference) - dayNumber(date);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function allowsDecimal(currency: Currency): boolean {
  return currency !== "IDR";
}

export function parseAmountInput(value: string, currency: Currency): string {
  if (!allowsDecimal(currency)) {
    return value
      .replace(/\D/g, "")
      .replace(/^0+(?=\d)/, "")
      .slice(0, 12);
  }
  const cleaned = value.replace(/[^\d.]/g, "");
  const dotIndex = cleaned.indexOf(".");
  const hasDot = dotIndex !== -1;
  const intSource = hasDot ? cleaned.slice(0, dotIndex) : cleaned;
  const decSource = hasDot ? cleaned.slice(dotIndex + 1).replace(/\./g, "") : "";
  const intPart = intSource.replace(/^0+(?=\d)/, "").slice(0, 9);
  const decPart = decSource.slice(0, 2);
  if (!hasDot) return intPart;
  if (!intPart && !decSource) return "0.";
  return `${intPart || "0"}.${decPart}`;
}

export function formatAmountInput(raw: string, currency: Currency): string {
  if (!raw) return "";
  const allowDecimal = allowsDecimal(currency);
  const dotIndex = raw.indexOf(".");
  const hasDot = allowDecimal && dotIndex !== -1;
  const intSource = hasDot ? raw.slice(0, dotIndex) : raw;
  const decPart = hasDot ? raw.slice(dotIndex + 1) : "";
  const grouped = intSource ? getIntegerFormatter(currency).format(Number(intSource)) : "";
  if (!hasDot) return grouped;
  return `${grouped || "0"}.${decPart}`;
}

export function amountInputToNumber(raw: string): number {
  const value = Number(raw || "0");
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
