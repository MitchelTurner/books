import { genreLabel, type Book } from "./types";
import { clip, countBook, countWords, sentences } from "./text";

export type Suggestion = {
  id: string;
  title: string;
  observation: string;
  idea: string;
  chapterId?: string;
  kind: "structure" | "scene" | "line";
};

const STOP = new Set(
  "about above after again against already almost among another around because before being between book books chapter character characters could decided during every everything first from have having into itself little might never other people person should something someone still their there these thing things those through under until where which while would write writer writing".split(
    " ",
  ),
);

const ROLES = [
  "consultant",
  "clerk",
  "mayor",
  "detective",
  "captain",
  "lawyer",
  "doctor",
  "nurse",
  "officer",
  "professor",
  "scientist",
  "minister",
  "priest",
];

const NEXT_SCENE: Record<string, string> = {
  literary:
    "Put them in a room where being right costs a loyalty. End the scene before anyone apologizes.",
  mystery:
    "Bring in a fact that makes the last explanation impossible, and hand it to someone who benefits from the confusion.",
  thriller:
    "Start a clock. Someone has to leave a place in the next hour, and the exit is watched.",
  sf: "Change one rule of the world in front of the reader, and show a person who cannot afford the new rule.",
  fantasy:
    "Make the magic demand a payment the protagonist has already promised to someone else.",
  romance:
    "Give them a reason to tell the truth and a better reason, in the same conversation, to keep it.",
  historical:
    "Let a public rule — a law, a custom, a price — interrupt a private decision.",
  memoir:
    "Stay in one afternoon. Include the detail you would rather summarize, and do not explain what it meant.",
  nonfiction:
    "Follow one person through the system you are explaining. Let their errand carry the argument.",
  ya: "Give the protagonist a choice that embarrasses them in front of the exact person whose opinion they pretend not to need.",
};

function wholeWordCount(text: string, word: string): number {
  const match = text.toLowerCase().match(new RegExp(`\\b${word}\\b`, "g"));
  return match?.length ?? 0;
}

export function analyzeBook(book: Book): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const total = countBook(book);
  const manuscript = book.chapters.map((chapter) => chapter.body).join("\n");
  const lastChapter = book.chapters[book.chapters.length - 1];
  const lastLine = sentences(lastChapter?.body ?? "").at(-1) ?? "";

  const next = NEXT_SCENE[book.genre] ?? NEXT_SCENE.literary;
  suggestions.push({
    id: "next-scene",
    kind: "scene",
    title: "The next scene",
    observation: lastLine
      ? `The draft currently leaves you on “${clip(lastLine, 110)}”.`
      : "The manuscript does not have a scene yet.",
    idea: lastLine
      ? `${next} Write it as a continuation of that line, not as a new beginning.`
      : "Write a scene in which someone wants a specific thing and can be refused it.",
    chapterId: lastChapter?.id,
  });

  if (book.premise.toLowerCase().includes("thought leader") && !/thought leader/i.test(manuscript)) {
    suggestions.push({
      id: "premise-gap",
      kind: "structure",
      title: "The thought leader is still offstage",
      observation:
        "The premise turns on a thought leader the city, or the reader, already trusts. Nobody like that has entered a scene.",
      idea: "Write the room before you research the person. What do they ask for that sounds reasonable, and what does your protagonist refuse to concede in public?",
    });
  } else {
    const missing = premiseGaps(book.premise, manuscript);
    if (missing.length > 0) {
      suggestions.push({
        id: "premise-gap",
        kind: "structure",
        title: "The premise has not arrived yet",
        observation: `The premise promises ${missing.join(" and ")}. The draft has not used those words.`,
        idea: `Write the scene that would make ${missing[0]} unavoidable. If you can finish the book without that scene, the premise is a jacket flap, not a plot.`,
      });
    }
  }

  const unnamed = ROLES.find((role) => {
    if (wholeWordCount(manuscript, role) < 3) return false;
    return !book.cards.some(
      (card) => card.kind === "character" && card.title.toLowerCase().includes(role),
    );
  });
  if (unnamed) {
    suggestions.push({
      id: "unnamed-role",
      kind: "scene",
      title: `Name the ${unnamed}`,
      observation: `“${unnamed}” is doing plot work and does not have a name or a character card.`,
      idea: `Give the ${unnamed} a name and one demand that has a date on it. A symbol can wait. A person who needs something by Thursday cannot.`,
    });
  }

  const lengths = book.chapters.map((chapter) => ({
    chapter,
    words: countWords(chapter.body),
  }));
  const substantial = lengths.filter((entry) => entry.words > 0);
  if (substantial.length >= 2) {
    const longest = substantial.reduce((a, b) => (a.words > b.words ? a : b));
    const shortest = substantial.reduce((a, b) => (a.words < b.words ? a : b));
    if (shortest.words < 80 && longest.words > shortest.words * 3) {
      suggestions.push({
        id: "short-chapter",
        kind: "structure",
        title: `“${shortest.chapter.title}” is still a sketch`,
        observation: `${shortest.chapter.title} is ${shortest.words} words. ${longest.chapter.title} is ${longest.words}. The short one reads as a note you meant to grow.`,
        idea: "Stay in the short chapter until something changes hands — a key, a secret, a refusal. If nothing can change hands, move the lines into notes and let the book close on the previous scene.",
        chapterId: shortest.chapter.id,
      });
    }
  }

  for (const chapter of book.chapters) {
    const last = sentences(chapter.body).at(-1) ?? "";
    if (/\b(felt sure|right thing|at last|everything was fine|it was over)\b/i.test(last)) {
      suggestions.push({
        id: "soft-ending",
        kind: "line",
        title: `“${chapter.title}” lands too neatly`,
        observation: `The chapter ends on “${clip(last, 120)}”. That sentence forgives the scene.`,
        idea: "Cut the summing-up. End on the thing she does not say, or on the person in the room she chose not to approach.",
        chapterId: chapter.id,
      });
      break;
    }
  }

  for (const chapter of book.chapters) {
    const run = anaphora(sentences(chapter.body));
    if (run) {
      suggestions.push({
        id: "anaphora",
        kind: "line",
        title: `“${run.word}” opens ${run.count} sentences in a row`,
        observation: `${chapter.title} falls into a chant of “${run.word}”. The paragraph stops moving.`,
        idea: `Keep one “${run.word}”. Open the next sentence on an object, a time, or the other person in the room.`,
        chapterId: chapter.id,
      });
      break;
    }
  }

  const weak: string[] = [];
  for (const word of ["suddenly", "very", "really"]) {
    const n = wholeWordCount(manuscript, word);
    if (n > 0) weak.push(`${word} ×${n}`);
  }
  const began = (manuscript.match(/\b(began|started) to\b/gi) ?? []).length;
  if (began > 0) weak.push(`began/started to ×${began}`);
  if (weak.length > 0) {
    suggestions.push({
      id: "weak-words",
      kind: "line",
      title: "The speed is being announced",
      observation: `Line noise: ${weak.join(", ")}.`,
      idea: "Delete “suddenly” and show the thought arriving. Replace “began to” with the verb she actually does.",
    });
  }

  const filters = ["felt", "seemed", "noticed", "realized", "wondered"].filter(
    (word) => wholeWordCount(manuscript, word) > 0,
  );
  if (filters.length >= 2 || wholeWordCount(manuscript, "felt") >= 2) {
    suggestions.push({
      id: "filters",
      kind: "line",
      title: "Feeling is doing the seeing",
      observation: `Filter words in the draft: ${filters.join(", ") || "felt"}. They report an emotion the body already showed.`,
      idea: "Replace “she felt sure” with the action that follows the certainty, or with the detail that makes the reader sure without her.",
    });
  }

  if (total > 350) {
    const quoted = quotedWords(manuscript);
    const ratio = quoted / total;
    if (ratio < 0.08) {
      suggestions.push({
        id: "dialogue",
        kind: "scene",
        title: "Almost nobody speaks",
        observation: `About ${Math.round(ratio * 100)}% of the words are inside quotation marks. For ${genreLabel(book.genre).toLowerCase()}, the draft is carrying its turns in narration.`,
        idea: "Put two people in a room who want different outcomes from the same ten minutes. Let them say the practical thing, not the thematic thing.",
      });
    }
  }

  const opening = sentences(book.chapters[0]?.body ?? "")
    .slice(0, 2)
    .join(" ");
  if (/\b(woke up|alarm clock|morning sun|dark and stormy)\b/i.test(opening)) {
    suggestions.push({
      id: "opening",
      kind: "line",
      title: "The book starts before the trouble",
      observation: "The opening spends its first breath on waking, weather, or a clock.",
      idea: "Begin on the errand. The morning can be implied by what she is late for.",
      chapterId: book.chapters[0]?.id,
    });
  }

  return suggestions.slice(0, 7);
}

function premiseGaps(premise: string, manuscript: string): string[] {
  const hay = manuscript.toLowerCase();
  const words = premise.toLowerCase().match(/[a-z]{6,}/g) ?? [];
  const missing: string[] = [];
  for (const word of words) {
    if (STOP.has(word) || missing.includes(word)) continue;
    if (!hay.includes(word)) missing.push(word);
    if (missing.length === 2) break;
  }
  return missing;
}

function anaphora(lines: string[]): { word: string; count: number } | null {
  let run = 1;
  let prev = "";
  for (const line of lines) {
    const word = (line.match(/[A-Za-z']+/) ?? [""])[0];
    if (word && word.toLowerCase() === prev && /^(she|he|they|i|the|it)$/i.test(word)) {
      run += 1;
      if (run >= 4) return { word, count: run };
    } else {
      run = 1;
      prev = word.toLowerCase();
    }
  }
  return null;
}

function quotedWords(text: string): number {
  const parts = text.match(/"([^"]*)"/g) ?? [];
  return parts.reduce((sum, part) => sum + countWords(part.replace(/"/g, "")), 0);
}
