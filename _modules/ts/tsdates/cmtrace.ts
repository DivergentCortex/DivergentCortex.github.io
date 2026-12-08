export function formatCmtraceTime(date: Date): [string, string] {
  if (!Number.isFinite(date.getTime())) throw new TypeError("CMTrace date must be valid.");
  const pad = (value: number, width = 2): string => String(value).padStart(width, "0");
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
  const day = `${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${date.getFullYear()}`;
  return [time, day];
}

export function formatLocalDateStamp(date: Date): string {
  if (!Number.isFinite(date.getTime())) throw new TypeError("Log date must be valid.");
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
}
