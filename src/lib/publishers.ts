import { genreLabel, type GenreId } from "./types";

export type Path = "agent" | "open-period" | "unagented";

export type Publisher = {
  name: string;
  url: string;
  genres: GenreId[];
  minWords: number;
  maxWords: number;
  path: Path;
  note: string;
};

export const PUBLISHERS: Publisher[] = [
  {
    name: "Graywolf Press",
    url: "https://www.graywolfpress.org",
    genres: ["literary", "memoir", "nonfiction"],
    minWords: 40000,
    maxWords: 110000,
    path: "agent",
    note: "Literary fiction, essays, and memoir. Queries generally come through agents. Read the current page before you send anything.",
  },
  {
    name: "Coffee House Press",
    url: "https://coffeehousepress.org",
    genres: ["literary", "memoir", "nonfiction"],
    minWords: 45000,
    maxWords: 100000,
    path: "open-period",
    note: "Independent literary press. They announce reading periods. Check whether a window is open.",
  },
  {
    name: "Akashic Books",
    url: "https://www.akashicbooks.com",
    genres: ["literary", "mystery", "thriller"],
    minWords: 50000,
    maxWords: 100000,
    path: "unagented",
    note: "Reads unsolicited queries. A fit for urban fiction, noir, and political stories. Confirm the current guidelines.",
  },
  {
    name: "Soho Press",
    url: "https://sohopress.com",
    genres: ["mystery", "thriller", "literary"],
    minWords: 70000,
    maxWords: 110000,
    path: "agent",
    note: "Soho Crime and a literary list. An agent is the normal path.",
  },
  {
    name: "Melville House",
    url: "https://www.mhpbooks.com",
    genres: ["literary", "nonfiction"],
    minWords: 40000,
    maxWords: 100000,
    path: "agent",
    note: "Literary fiction and political nonfiction, often with a sharp argument.",
  },
  {
    name: "Two Dollar Radio",
    url: "https://twodollarradio.com",
    genres: ["literary"],
    minWords: 40000,
    maxWords: 90000,
    path: "open-period",
    note: "Independent press. Submissions open in announced periods, not year-round.",
  },
  {
    name: "Forest Avenue Press",
    url: "https://www.forestavenuepress.com",
    genres: ["literary"],
    minWords: 50000,
    maxWords: 110000,
    path: "open-period",
    note: "Portland literary press. Opens for submissions in announced windows and has been debut-friendly when open.",
  },
  {
    name: "7.13 Books",
    url: "https://713books.com",
    genres: ["literary"],
    minWords: 50000,
    maxWords: 100000,
    path: "open-period",
    note: "A small list of debut novels. Confirm they are open and that the length fits the current call.",
  },
  {
    name: "Hub City Press",
    url: "https://hubcity.org/hub-city-press",
    genres: ["literary", "memoir"],
    minWords: 50000,
    maxWords: 100000,
    path: "open-period",
    note: "Independent press with a strong sense of place. Watch for reading periods.",
  },
  {
    name: "Sarabande Books",
    url: "https://www.sarabandebooks.org",
    genres: ["literary", "memoir"],
    minWords: 40000,
    maxWords: 90000,
    path: "open-period",
    note: "Literary fiction, poetry, and essay. Uses contests and open periods rather than a standing slush pile.",
  },
  {
    name: "Blair",
    url: "https://www.blairpub.com",
    genres: ["literary", "memoir", "nonfiction"],
    minWords: 50000,
    maxWords: 100000,
    path: "open-period",
    note: "Independent Southern press. Check the submissions page for the current window.",
  },
  {
    name: "Soft Skull Press",
    url: "https://softskull.com",
    genres: ["literary", "nonfiction"],
    minWords: 50000,
    maxWords: 110000,
    path: "agent",
    note: "Literary fiction and nonfiction with an edge. Plan on an agent.",
  },
  {
    name: "Algonquin Books",
    url: "https://www.algonquin.com",
    genres: ["literary", "historical", "memoir"],
    minWords: 70000,
    maxWords: 110000,
    path: "agent",
    note: "Literary and commercial fiction. Agented submissions.",
  },
  {
    name: "W. W. Norton",
    url: "https://wwnorton.com",
    genres: ["literary", "historical", "memoir", "nonfiction"],
    minWords: 70000,
    maxWords: 130000,
    path: "agent",
    note: "Literary fiction and serious nonfiction. Queries come through agents.",
  },
  {
    name: "Grove Atlantic",
    url: "https://groveatlantic.com",
    genres: ["literary", "thriller", "memoir"],
    minWords: 60000,
    maxWords: 120000,
    path: "agent",
    note: "Literary fiction, international fiction, and some thrillers. Agented.",
  },
  {
    name: "Riverhead",
    url: "https://www.penguinrandomhouse.com/imprints/riverhead/",
    genres: ["literary", "memoir"],
    minWords: 70000,
    maxWords: 120000,
    path: "agent",
    note: "A Penguin Random House literary imprint. Agent only.",
  },
  {
    name: "Knopf",
    url: "https://knopfdoubleday.com/imprint/knopf/",
    genres: ["literary", "historical", "memoir", "nonfiction"],
    minWords: 70000,
    maxWords: 140000,
    path: "agent",
    note: "Literary fiction and narrative nonfiction. Agent only.",
  },
  {
    name: "Bloomsbury",
    url: "https://www.bloomsbury.com",
    genres: ["literary", "historical", "ya", "nonfiction"],
    minWords: 60000,
    maxWords: 120000,
    path: "agent",
    note: "Literary and commercial lists, plus young adult. Use an agent.",
  },
  {
    name: "Small Beer Press",
    url: "https://smallbeerpress.com",
    genres: ["fantasy", "literary"],
    minWords: 60000,
    maxWords: 120000,
    path: "agent",
    note: "Literary fantasy and slipstream. Check whether they are reading; many titles arrive through agents.",
  },
  {
    name: "Tachyon Publications",
    url: "https://tachyonpublications.com",
    genres: ["sf", "fantasy"],
    minWords: 70000,
    maxWords: 130000,
    path: "agent",
    note: "Science fiction and fantasy, often with a literary bent. Agented is the usual route.",
  },
  {
    name: "Tor Publishing Group",
    url: "https://torpublishinggroup.com",
    genres: ["sf", "fantasy", "thriller"],
    minWords: 80000,
    maxWords: 150000,
    path: "agent",
    note: "The large dedicated science fiction and fantasy house in the US. Imprints expect agents.",
  },
  {
    name: "Orbit",
    url: "https://www.orbitbooks.net",
    genres: ["sf", "fantasy"],
    minWords: 90000,
    maxWords: 150000,
    path: "agent",
    note: "Commercial science fiction and fantasy. Agent only.",
  },
  {
    name: "DAW",
    url: "https://dawbooks.com",
    genres: ["sf", "fantasy"],
    minWords: 80000,
    maxWords: 140000,
    path: "agent",
    note: "Long-running science fiction and fantasy imprint. Plan on an agent.",
  },
  {
    name: "Minotaur Books",
    url: "https://us.macmillan.com/minotaurbooks/",
    genres: ["mystery", "thriller"],
    minWords: 70000,
    maxWords: 110000,
    path: "agent",
    note: "Mystery and crime, an imprint of St. Martin's. Agent only.",
  },
  {
    name: "Crooked Lane Books",
    url: "https://www.crookedlanebooks.com",
    genres: ["mystery", "thriller"],
    minWords: 70000,
    maxWords: 100000,
    path: "agent",
    note: "Mystery, crime, and suspense. Agented submissions.",
  },
  {
    name: "Sourcebooks",
    url: "https://www.sourcebooks.com",
    genres: ["romance", "thriller", "historical", "ya", "mystery"],
    minWords: 70000,
    maxWords: 110000,
    path: "agent",
    note: "Commercial fiction across several genres. Read the imprint that matches the book.",
  },
  {
    name: "Kensington",
    url: "https://www.kensingtonbooks.com",
    genres: ["romance", "mystery", "thriller", "historical"],
    minWords: 70000,
    maxWords: 110000,
    path: "open-period",
    note: "Commercial house. Some imprints post guidelines for unagented queries. Match the imprint, then confirm the page is current.",
  },
  {
    name: "Harlequin",
    url: "https://www.harlequin.com",
    genres: ["romance"],
    minWords: 50000,
    maxWords: 90000,
    path: "unagented",
    note: "Romance lines publish their own guidelines, and several have read unagented work. Match a line, not just the house.",
  },
];

export const QUERY_RESOURCES = [
  {
    name: "Manuscript Wishlist",
    url: "https://www.manuscriptwishlist.com",
    note: "Agents say what they want, in their own words.",
  },
  {
    name: "QueryTracker",
    url: "https://querytracker.net",
    note: "A working list of agents and who is open.",
  },
  {
    name: "Publishers Marketplace",
    url: "https://www.publishersmarketplace.com",
    note: "Who sold what. Useful when a house on this list wants an agent.",
  },
];

export type PublisherMatch = {
  publisher: Publisher;
  score: number;
  reasons: string[];
};

export function matchPublishers(input: {
  genre: string;
  words: number;
  comps: string;
}): PublisherMatch[] {
  const matches = PUBLISHERS.map((publisher) => scorePublisher(input, publisher));
  matches.sort((a, b) => b.score - a.score || a.publisher.name.localeCompare(b.publisher.name));
  return matches;
}

function scorePublisher(
  input: { genre: string; words: number; comps: string },
  publisher: Publisher,
): PublisherMatch {
  let score = 0;
  const reasons: string[] = [];
  if (publisher.genres.includes(input.genre as GenreId)) {
    score += 6;
    reasons.push(`Publishes ${genreLabel(input.genre).toLowerCase()}.`);
  } else {
    reasons.push("Outside their usual genres.");
  }
  if (input.words >= publisher.minWords && input.words <= publisher.maxWords) {
    score += 3;
    reasons.push("Length sits in the range they usually buy.");
  } else if (input.words < 40000) {
    reasons.push(
      `This draft is ${input.words.toLocaleString()} words. They usually buy a finished book around ${publisher.minWords.toLocaleString()}–${publisher.maxWords.toLocaleString()}.`,
    );
  } else if (input.words < publisher.minWords) {
    score += 1;
    reasons.push("Shorter than their usual range.");
  } else {
    reasons.push("Longer than their usual range.");
  }
  if (input.comps.toLowerCase().includes(publisher.name.toLowerCase())) {
    score += 2;
    reasons.push("You named them in your comps.");
  }
  if (publisher.path === "unagented") reasons.push("Has read unagented queries.");
  if (publisher.path === "open-period") reasons.push("Reads in announced windows.");
  if (publisher.path === "agent") reasons.push("Plan on an agent.");
  return { publisher, score, reasons };
}

export function pathLabel(path: Path): string {
  if (path === "agent") return "Wants an agent";
  if (path === "open-period") return "Opens for submissions";
  return "Reads unagented queries";
}
