import { DEFAULT_MILESTONES, type Book } from "./types";
import { addDays, countBook, localISODate } from "./text";

const CHAPTERS = [
  {
    id: "ch-counter",
    title: "The counter",
    body: `Mara Voss put the form on the counter before she lost the nerve to keep it in her bag.

The clerk did not look up. "Council is not a comment card," he said. "You understand it is an election."

"I understand it is a harbor." She heard how small that sounded and left it there anyway.

He turned the page around and tapped the line for occupation. She wrote fisheries biologist, then the name of the lab, then the name of the cove the lab was supposed to speak for. The pen skipped. She went over the word cove until it dented the paper.

"You need twenty signatures before Friday if you want the ballot," he said. "Not supporters. Signatures. People who can find their own address without your help."

A man in a port jacket was reading the notice about the sale. He smiled at the word redevelopment as if it had been written for him. Mara knew his face from the drawings in the paper: the consultant the city had hired to explain why the docks were worth more empty. The consultant's name was printed under the drawing. She did not say it, even to herself.

She almost spoke to him. She did not. The clerk was still waiting, and the form was still only half a decision.

Outside, the wind came up the street from the water and put salt on her teeth. She stood on the sidewalk with the copy of the form in her pocket and felt sure she had done the right thing.`,
  },
  {
    id: "ch-tide",
    title: "Night tide",
    body: `The tide was wrong for a walk and she walked anyway.

At the third piling the water was already over the step her father had called the honest step, the one that told you whether the harbor was telling the truth. She counted the boats still tied. Eleven. In June there would have been forty. The sale pamphlet called this underuse. She called it winter, and also the year the cannery cut its second shift, and also the fact that the ice machine had been broken since March.

A seal surfaced and looked at her with the flat courtesy of an animal that did not need her campaign plans, which she did not have.

"Don't," she said, and then felt ridiculous, because the seal had not offered a vote.

She took out her notebook, the yellow one the lab trusted more than the tablets, and wrote the numbers she could defend: dissolved oxygen, the eelgrass line, the date the last juvenile salmon had been seen under the pier. None of it would fit on a flyer. All of it would be asked for if she was any good at this.

Somewhere up the hill a door closed. She did not turn. If she turned she would go home and answer email, and the harbor would become a paragraph again.

The water lifted. It made a sound against the hulls like a crowd trying to be quiet. She stayed until her shoes were dark and her hands were useless with cold.

Suddenly the consultant's drawing was in her head again, the one with the glass and the little trees. She shut the notebook on it.`,
  },
  {
    id: "ch-hours",
    title: "Office hours",
    body: `She set the oxygen meter on the lab bench and did not turn it on.

She read the council agenda for Thursday. She read it again. She underlined the sale and then underlined her own name, which was not on the agenda, which was the problem and also the relief.

She called her sister and hung up before the second ring.

She lined the sample jars with their labels facing out, as if order could be entered into evidence.

"You're early," said Dennis, from the doorway. He ran the boat when the weather allowed and the gossip when it did not.

"I'm trying to find a sentence that is true and also short."

"Those are usually two sentences." He nodded at the agenda. "They'll ask you what you want built. They don't know what to do with a person who wants a thing left alone."

She thought of the consultant's smile. She thought of the honest step under a foot of water. She thought of her father, who had hated meetings and attended all of them.

She said, "Then I'll ask for the water, and let them be confused."

Dennis laughed once. "Wear the blue coat. The green one makes you look like you're about to apologize."`,
  },
  {
    id: "ch-door",
    title: "The door",
    body: `Mara printed the flyer and put it in a drawer.

She would take it out tomorrow.`,
  },
];

export function sampleBook(today = localISODate()): Book {
  const book: Book = {
    id: "salt-seat",
    title: "Salt Seat",
    author: "Sample Author",
    genre: "literary",
    premise:
      "Mara Voss, a fisheries biologist in a coastal town, files to run for city council to stop a harbor sale. A thought leader the city trusts wants the waterfront sold, and Mara has not yet sat in a room with him. The campaign will ask her to become someone the book has not decided she is.",
    comps: "A smaller harbor novel in the vein of a municipal fiction, closer to a council agenda than to a thriller.",
    targetWords: 75000,
    deadline: addDays(today, 160),
    dailyGoal: 500,
    format: "manuscript",
    chapters: CHAPTERS.map((chapter) => ({ ...chapter })),
    cards: [
      {
        id: "card-mara",
        kind: "character",
        title: "Mara Voss",
        body: "Fisheries biologist. Counts fish and, as of this week, signatures. Wants a sentence that is both true and short.",
      },
      {
        id: "card-dennis",
        kind: "character",
        title: "Dennis",
        body: "Runs the boat when the weather allows and the gossip when it does not. Thinks the green coat looks like an apology.",
      },
      {
        id: "card-harbor",
        kind: "place",
        title: "The harbor",
        body: "Eleven boats in winter. The honest step at the third piling. The ice machine has been broken since March.",
      },
      {
        id: "card-sale",
        kind: "thread",
        title: "The sale",
        body: "A pamphlet that calls winter underuse. A Thursday agenda. A consultant with a drawing of glass and little trees.",
      },
    ],
    assignments: [],
    milestones: DEFAULT_MILESTONES.map((milestone) =>
      milestone.id === "premise" ? { ...milestone, done: true } : { ...milestone },
    ),
    log: [
      { date: addDays(today, -8), words: 610 },
      { date: addDays(today, -7), words: 240 },
      { date: addDays(today, -5), words: 800 },
      { date: addDays(today, -2), words: 530 },
      { date: addDays(today, -1), words: 470 },
      { date: today, words: 310 },
    ],
    lastWords: 0,
    sample: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  book.lastWords = countBook(book);
  return book;
}
