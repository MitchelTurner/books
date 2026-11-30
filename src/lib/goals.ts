import type { Book } from "./types";
import { addDays, countBook, localISODate } from "./text";

export type Pace = {
  written: number;
  remaining: number;
  todayWords: number;
  daysLeft: number | null;
  neededPerDay: number | null;
  finishDate: string;
  daysNeeded: number;
  streak: number;
  onTrack: boolean | null;
};

export function paceOf(book: Book, today = localISODate()): Pace {
  const written = countBook(book);
  const remaining = Math.max(0, book.targetWords - written);
  const todayWords = book.log.find((entry) => entry.date === today)?.words ?? 0;
  let daysLeft: number | null = null;
  if (book.deadline) {
    const [y, m, d] = book.deadline.split("-").map(Number);
    const [ty, tm, td] = today.split("-").map(Number);
    const end = new Date(y, m - 1, d).getTime();
    const start = new Date(ty, tm - 1, td).getTime();
    daysLeft = Math.round((end - start) / 86_400_000);
  }
  const neededPerDay = daysLeft !== null && daysLeft > 0 ? Math.ceil(remaining / daysLeft) : null;
  const goal = Math.max(1, book.dailyGoal);
  const daysNeeded = remaining === 0 ? 0 : Math.ceil(remaining / goal);
  const finishDate = addDays(today, daysNeeded);
  const streak = writingStreak(book.log, today);
  const onTrack =
    neededPerDay === null ? null : book.dailyGoal >= neededPerDay || remaining === 0;
  return { written, remaining, todayWords, daysLeft, neededPerDay, finishDate, daysNeeded, streak, onTrack };
}

export function writingStreak(log: Book["log"], today: string): number {
  const days = new Set(log.filter((entry) => entry.words > 0).map((entry) => entry.date));
  let cursor = days.has(today) ? today : addDays(today, -1);
  if (!days.has(cursor)) return 0;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function recentDays(log: Book["log"], today: string, count = 14): { date: string; words: number }[] {
  const days: { date: string; words: number }[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset);
    days.push({ date, words: log.find((entry) => entry.date === date)?.words ?? 0 });
  }
  return days;
}
