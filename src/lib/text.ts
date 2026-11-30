import type { Book } from "./types";

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countBook(book: Pick<Book, "chapters">): number {
  return book.chapters.reduce((sum, chapter) => sum + countWords(chapter.body), 0);
}

export function localISODate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + days);
  return localISODate(date);
}

export function lastName(author: string): string {
  const parts = author.trim().split(/\s+/).filter(Boolean);
  return (parts[parts.length - 1] || "AUTHOR").toUpperCase();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function slug(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "book";
}

export function sentences(text: string): string[] {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return [];
  return flat
    .split(/(?<=[.!?])\s+(?=[A-Z"“])/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function clip(text: string, max = 140): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return flat.slice(0, max - 1).trimEnd() + "…";
}

export function withWritingProgress(prev: Book, next: Book, today = localISODate()): Book {
  const before = countBook(prev);
  const after = countBook(next);
  const delta = after - before;
  let log = next.log;
  if (delta > 0) {
    const copy = log.map((entry) => ({ ...entry }));
    const row = copy.find((entry) => entry.date === today);
    if (row) row.words += delta;
    else copy.push({ date: today, words: delta });
    log = copy;
  }
  return { ...next, log, lastWords: after };
}
