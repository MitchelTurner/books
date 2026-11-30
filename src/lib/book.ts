import {
  DEFAULT_MILESTONES,
  GENRES,
  type Assignment,
  type Book,
  type Card,
  type Chapter,
  type FormatPreset,
  type GenreId,
  type Milestone,
} from "./types";
import { countBook } from "./text";

const ID = /^[a-zA-Z0-9_-]{1,80}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseBook(input: unknown): Book | null {
  if (!input || typeof input !== "object") return null;
  const record = input as Record<string, unknown>;
  if (typeof record.id !== "string" || !ID.test(record.id)) return null;
  if (typeof record.title !== "string" || record.title.trim() === "") return null;
  const chapters = parseChapters(record.chapters);
  if (!chapters) return null;
  const genre = GENRES.some((item) => item.id === record.genre) ? (record.genre as GenreId) : "literary";
  const format = record.format === "paperback" || record.format === "reading" ? record.format : "manuscript";
  const book: Book = {
    id: record.id,
    title: record.title.trim().slice(0, 200),
    author: stringField(record.author, "Author", 200),
    genre,
    premise: stringField(record.premise, "", 4000),
    comps: stringField(record.comps, "", 2000),
    targetWords: intField(record.targetWords, 80000, 1000, 500000),
    deadline: typeof record.deadline === "string" && DATE.test(record.deadline) ? record.deadline : "",
    dailyGoal: intField(record.dailyGoal, 500, 50, 20000),
    format: format as FormatPreset,
    chapters,
    cards: parseCards(record.cards),
    assignments: parseAssignments(record.assignments),
    milestones: parseMilestones(record.milestones),
    log: parseLog(record.log),
    lastWords: intField(record.lastWords, 0, 0, 5_000_000),
    sample: record.sample === true,
    createdAt: typeof record.createdAt === "string" ? record.createdAt : new Date().toISOString(),
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : new Date().toISOString(),
  };
  if (JSON.stringify(book).length > 1_200_000) return null;
  book.lastWords = countBook(book);
  return book;
}

function stringField(value: unknown, fallback: string, max: number): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, max);
}

function intField(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function parseChapters(value: unknown): Chapter[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 400) return null;
  const chapters: Chapter[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || !ID.test(record.id)) return null;
    if (typeof record.title !== "string") return null;
    if (typeof record.body !== "string") return null;
    chapters.push({
      id: record.id,
      title: record.title.slice(0, 200),
      body: record.body.slice(0, 400_000),
    });
  }
  return chapters;
}

function parseCards(value: unknown): Card[] {
  if (!Array.isArray(value)) return [];
  const cards: Card[] = [];
  for (const item of value.slice(0, 200)) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || !ID.test(record.id)) continue;
    const kind = record.kind === "place" || record.kind === "thread" ? record.kind : "character";
    if (typeof record.title !== "string" || typeof record.body !== "string") continue;
    cards.push({
      id: record.id,
      kind,
      title: record.title.slice(0, 200),
      body: record.body.slice(0, 8000),
    });
  }
  return cards;
}

function parseAssignments(value: unknown): Assignment[] {
  if (!Array.isArray(value)) return [];
  const assignments: Assignment[] = [];
  for (const item of value.slice(0, 80)) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.catalogId !== "string" || record.catalogId.length > 80) continue;
    const status = record.status === "doing" || record.status === "done" ? record.status : "open";
    assignments.push({ catalogId: record.catalogId, status });
  }
  return assignments;
}

function parseMilestones(value: unknown): Milestone[] {
  const incoming = new Map<string, boolean>();
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!item || typeof item !== "object") continue;
      const record = item as Record<string, unknown>;
      if (typeof record.id === "string") incoming.set(record.id, record.done === true);
    }
  }
  return DEFAULT_MILESTONES.map((milestone) => ({
    ...milestone,
    done: incoming.get(milestone.id) ?? false,
  }));
}

function parseLog(value: unknown): Book["log"] {
  if (!Array.isArray(value)) return [];
  const log: Book["log"] = [];
  for (const item of value.slice(0, 2000)) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.date !== "string" || !DATE.test(record.date)) continue;
    if (typeof record.words !== "number" || record.words < 0) continue;
    log.push({ date: record.date, words: Math.min(200_000, Math.round(record.words)) });
  }
  return log;
}

export function blankBook(partial: {
  title: string;
  author: string;
  genre: GenreId;
  premise: string;
}): Book {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: partial.title.trim() || "Untitled",
    author: partial.author.trim() || "Author",
    genre: partial.genre,
    premise: partial.premise.trim(),
    comps: "",
    targetWords: 80000,
    deadline: "",
    dailyGoal: 500,
    format: "manuscript",
    chapters: [{ id: crypto.randomUUID(), title: "Chapter 1", body: "" }],
    cards: [],
    assignments: [],
    milestones: DEFAULT_MILESTONES.map((milestone) => ({ ...milestone })),
    log: [],
    lastWords: 0,
    sample: false,
    createdAt: now,
    updatedAt: now,
  };
}
