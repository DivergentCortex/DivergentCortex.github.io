import { formatLocalDate, formatLocalDateTime, normalizeDate, normalizeIngestionDate } from "../dates.js";

const normalized = normalizeDate("2026-06-27");
if (formatLocalDate(normalized) !== "2026-06-27") {
  throw new Error("formatLocalDate did not preserve the normalized date");
}
if (formatLocalDateTime("2026-06-27 14:15:16.123") !== "2026-06-27 14:15:16") {
  throw new Error("formatLocalDateTime did not emit the canonical local readable time");
}

const ingest = normalizeIngestionDate("20260627");
if (ingest.localDate !== "2026-06-27") {
  throw new Error("normalizeIngestionDate did not preserve the local date");
}
if (ingest.localDateTime !== "2026-06-27 00:00:00") {
  throw new Error("normalizeIngestionDate did not emit the canonical local readable time");
}
if (ingest.sourceType !== "string") {
  throw new Error("normalizeIngestionDate did not detect the source type");
}
if (Object.prototype.hasOwnProperty.call(ingest, "epochMs")) {
  throw new Error("normalizeIngestionDate should not expose epoch output");
}

const sessionMeta = normalizeDate("2026-06-27T17:06:30.020Z");
if (formatLocalDate(sessionMeta) !== "2026-06-27") {
  throw new Error("Codex session_meta timestamp did not normalize to the local date");
}
if (formatLocalDateTime(sessionMeta) !== "2026-06-27 10:06:30") {
  throw new Error("Codex session_meta timestamp did not normalize to local readable time");
}

const rowStamp = normalizeDate("2026-06-27T17:11:19.414Z");
if (formatLocalDate(rowStamp) !== "2026-06-27") {
  throw new Error("Codex event timestamp did not normalize to the local date");
}
if (formatLocalDateTime(rowStamp) !== "2026-06-27 10:11:19") {
  throw new Error("Codex event timestamp did not normalize to local readable time");
}


