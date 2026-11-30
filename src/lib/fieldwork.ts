import type { Book } from "./types";
import { clip, sentences } from "./text";

export type FieldAssignment = {
  catalogId: string;
  title: string;
  detail: string;
  why: string;
  effort: string;
  fit: "close" | "stretch";
  score: number;
};

type CatalogEntry = {
  id: string;
  title: string;
  detail: string;
  why: string;
  effort: string;
  keywords: string[];
};

export const CATALOG: CatalogEntry[] = [
  {
    id: "run-for-office",
    title: "Run for office",
    detail:
      "File for something small: a library board, a precinct seat, a neighborhood commission. You do not need to win. You need the form, the signature threshold, the oath, and the afternoon someone offers you a trade.",
    why: "Power in a book goes flat when the author has only seen it on a dais. The intrigue is the procedure.",
    effort: "Evenings, for as long as one filing period",
    keywords: [
      "council",
      "election",
      "mayor",
      "campaign",
      "office",
      "vote",
      "ballot",
      "government",
      "political",
      "senator",
      "governor",
      "candidate",
      "politics",
      "city hall",
    ],
  },
  {
    id: "thought-leader",
    title: "Talk to a thought leader",
    detail:
      "Write to someone whose public work your protagonist would argue with — a scholar, a columnist, a commissioner, an organizer. Ask for twenty minutes. Bring one scene and one question you cannot answer from the clips. Write down the sentence that surprises you. Do not put their words in a character's mouth.",
    why: "A thought leader in fiction is usually a mouthpiece. A real conversation gives you the reasonable case, which is the one your hero has to lose a point to.",
    effort: "One letter, one conversation",
    keywords: [
      "thought leader",
      "leader",
      "expert",
      "policy",
      "theory",
      "ethic",
      "philosophy",
      "professor",
      "economist",
      "scientist",
      "argument",
      "belief",
      "ideology",
      "research",
      "consultant",
      "intellectual",
    ],
  },
  {
    id: "do-the-job",
    title: "Work one shift of their job",
    detail:
      "Do the protagonist's work for a shift, or shadow someone who does it and stay through the boring hour. Take the notes they would be allowed to keep. Notice which task they rush because a person is waiting.",
    why: "Jobs in drafts are costumes. A shift gives you the sequence of small decisions that make a person competent.",
    effort: "One shift",
    keywords: [
      "job",
      "work",
      "shift",
      "lab",
      "biologist",
      "boat",
      "kitchen",
      "hospital",
      "teacher",
      "lawyer",
      "detective",
      "clinic",
      "farm",
      "office",
      "scientist",
    ],
  },
  {
    id: "sit-the-meeting",
    title: "Sit through the meeting",
    detail:
      "Attend the real version of the meeting your chapter summarizes: council, hearing, board, trial calendar, congregation, tenure review. Sit in the back. Write down the motion that passes while people are looking at their phones.",
    why: "Summarized meetings have villains. Real agendas have procedure, fatigue, and one item nobody came for.",
    effort: "One agenda",
    keywords: ["meeting", "hearing", "council", "agenda", "trial", "court", "committee", "board", "vote"],
  },
  {
    id: "go-to-the-place",
    title: "Be there at the hour it happens",
    detail:
      "Go to the setting at the hour the climax occupies. If the scene is a harbor at night, go at night, not on a sunny research trip. Record sounds and the thing that is closed.",
    why: "Place written from memory of a photograph tends to describe the view. Place written from the hour tends to describe the obstacle.",
    effort: "One visit, at the right hour",
    keywords: ["harbor", "town", "city", "street", "night", "river", "sea", "forest", "house", "room", "dock", "water"],
  },
  {
    id: "learn-the-skill",
    title: "Learn the skill they must perform",
    detail:
      "Take a lesson in the thing the plot requires them to do under pressure: the knot, the sauce, the testimony, the song, the repair. Stop when your hands understand the mistake a novice makes.",
    why: "Competence is specific. Readers trust a scene that knows the first mistake.",
    effort: "One lesson",
    keywords: ["skill", "sail", "cook", "testimony", "surgery", "music", "drive", "fight", "instrument", "language"],
  },
  {
    id: "live-the-constraint",
    title: "Live inside their money for two days",
    detail:
      "For two days, spend only what the character can spend, and keep their hours. Eat where they would eat. Decline the convenience that would solve a scene.",
    why: "Constraint makes plot. Comfort lets the author skip the errand.",
    effort: "Two days",
    keywords: ["money", "rent", "debt", "wage", "poor", "hunger", "broke", "class", "salary"],
  },
  {
    id: "interview-a-witness",
    title: "Interview someone who lived it",
    detail:
      "Find a person who has lived the event you are using — the illness, the migration, the layoff, the campaign, the flood. Ask what a competent stranger gets wrong. Pay them for the time if you can. Keep their sentences out of the book.",
    why: "Borrowed life is how a book gets its facts and loses its ethics. Take the correction, not the voice.",
    effort: "One conversation, arranged honestly",
    keywords: ["war", "grief", "illness", "divorce", "migration", "prison", "flood", "layoff", "death", "campaign"],
  },
  {
    id: "say-it-aloud",
    title: "Say the hard sentence to a room",
    detail:
      "Read the speech, the confession, or the ask out loud to more than one person. Notice where you rush, joke, or soften a clause. Put that flinch into the character or take the clause out.",
    why: "Sentences that have never been said aloud are often braver than a person can be. The flinch is the interesting part.",
    effort: "One reading",
    keywords: ["speech", "confess", "announce", "rally", "toast", "sermon", "testimony", "campaign"],
  },
  {
    id: "handle-the-object",
    title: "Handle the object the plot turns on",
    detail:
      "Hold the real object, or the closest legal cousin: the tool, the instrument, the filing stamp, the boat cleat, the paper the form is printed on. Note weight, smell, and the way it fails.",
    why: "Objects described from a catalog look chosen. Objects that have been held look used.",
    effort: "An hour with the thing",
    keywords: ["boat", "gun", "knife", "letter", "ring", "form", "instrument", "car", "key", "coat"],
  },
  {
    id: "cross-the-institution",
    title: "Cross the institution that has power over them",
    detail:
      "Do an ordinary errand inside the institution in the book: the records desk, the clinic window, the university office, the union hall. Wait in the line. Keep the form they give you.",
    why: "Institutions in fiction make speeches. In life they make you stand in the wrong line.",
    effort: "One errand",
    keywords: ["school", "hospital", "university", "agency", "police", "company", "union", "city", "lab", "court"],
  },
  {
    id: "keep-their-hours",
    title: "Keep their hours for three days",
    detail:
      "Wake, eat, and stop when they would. If they work a tide chart or a night shift, do that. Write for the hour they would have free, and no longer.",
    why: "A character's fatigue is hard to invent at a desk in the middle of your own morning.",
    effort: "Three days",
    keywords: ["night", "shift", "tide", "dawn", "insomnia", "hours", "winter"],
  },
];

function haystack(book: Book): string {
  const text = book.chapters
    .map((chapter) => chapter.body)
    .join("\n")
    .slice(0, 12000);
  return [book.premise, book.premise, book.genre, book.comps, text].join("\n").toLowerCase();
}

function evidence(book: Book, keywords: string[], used: Set<string>): string | null {
  for (const chapter of book.chapters) {
    for (const sentence of sentences(chapter.body)) {
      const trimmed = sentence.trim();
      if (used.has(trimmed)) continue;
      const lower = trimmed.toLowerCase();
      if (keywords.some((keyword) => lower.includes(keyword)) && trimmed.length < 200 && trimmed.length > 40) {
        used.add(trimmed);
        return clip(trimmed, 160);
      }
    }
  }
  return null;
}

export function suggestFieldwork(book: Book): FieldAssignment[] {
  const hay = haystack(book);
  const ranked = CATALOG.map((entry) => {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (!hay.includes(keyword)) continue;
      score += book.premise.toLowerCase().includes(keyword) ? 3 : 1;
    }
    return {
      catalogId: entry.id,
      title: entry.title,
      detail: entry.detail,
      why: entry.why,
      effort: entry.effort,
      fit: score >= 3 ? ("close" as const) : ("stretch" as const),
      score,
      keywords: entry.keywords,
    };
  });
  ranked.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  const used = new Set<string>();
  return ranked.map((entry) => {
    const line = evidence(book, entry.keywords, used);
    const { keywords: _keywords, ...assignment } = entry;
    return {
      ...assignment,
      why: line ? `${entry.why} The draft already leans here: “${line}”` : entry.why,
    };
  });
}

export function tailoredFieldwork(book: Book): FieldAssignment[] {
  const all = suggestFieldwork(book);
  const close = all.filter((entry) => entry.fit === "close");
  return (close.length >= 4 ? close : all).slice(0, 6);
}
