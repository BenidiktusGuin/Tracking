const numberFormatter = new Intl.NumberFormat("id-ID");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatRupiah(value: number): string {
  return `Rp ${numberFormatter.format(Math.abs(value))}`;
}

function trimDecimal(value: number): string {
  return value.toFixed(2).replace(/\.?0+$/, "").replace(".", ",");
}

export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${trimDecimal(value / 1_000_000_000)}m`;
  if (abs >= 1_000_000) return `${trimDecimal(value / 1_000_000)}jt`;
  if (abs >= 1_000) return `${trimDecimal(value / 1_000)}rb`;
  return numberFormatter.format(value);
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

export function formatTimestamp(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toDateTimeLocal(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

export function formatTime(value: string): string {
  const date = new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function parseDigits(value: string): string {
  return value
    .replace(/\D/g, "")
    .replace(/^0+(?=\d)/, "")
    .slice(0, 12);
}

export function formatDigits(digits: string): string {
  return digits ? formatNumber(Number(digits)) : "";
}
