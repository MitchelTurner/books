export const GENRES = [
  { id: "literary", label: "Literary fiction" },
  { id: "mystery", label: "Mystery" },
  { id: "thriller", label: "Thriller" },
  { id: "sf", label: "Science fiction" },
  { id: "fantasy", label: "Fantasy" },
  { id: "romance", label: "Romance" },
  { id: "historical", label: "Historical" },
  { id: "memoir", label: "Memoir" },
  { id: "nonfiction", label: "Nonfiction" },
  { id: "ya", label: "Young adult" },
] as const;

export type GenreId = (typeof GENRES)[number]["id"];

export type FormatPreset = "manuscript" | "paperback" | "reading";

export type Chapter = {
  id: string;
  title: string;
  body: string;
};

export type CardKind = "character" | "place" | "thread";

export type Card = {
  id: string;
  kind: CardKind;
  title: string;
  body: string;
};

export type AssignmentStatus = "open" | "doing" | "done";

export type Assignment = {
  catalogId: string;
  status: AssignmentStatus;
};

export type DayLog = {
  date: string;
  words: number;
};

export type Milestone = {
  id: string;
  label: string;
  done: boolean;
};

export type Book = {
  id: string;
  title: string;
  author: string;
  genre: GenreId;
  premise: string;
  comps: string;
  targetWords: number;
  deadline: string;
  dailyGoal: number;
  format: FormatPreset;
  chapters: Chapter[];
  cards: Card[];
  assignments: Assignment[];
  milestones: Milestone[];
  log: DayLog[];
  lastWords: number;
  sample: boolean;
  createdAt: string;
  updatedAt: string;
};

export const DEFAULT_MILESTONES: Milestone[] = [
  { id: "premise", label: "A premise you can say aloud", done: false },
  { id: "first", label: "A first chapter that can stand alone", done: false },
  { id: "middle", label: "The middle, where the plan fails", done: false },
  { id: "draft", label: "A complete draft", done: false },
  { id: "revise", label: "A revision that cuts the soft landings", done: false },
];

export function genreLabel(id: string): string {
  return GENRES.find((genre) => genre.id === id)?.label ?? "Fiction";
}
