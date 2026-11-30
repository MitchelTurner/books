import { analyzeBook } from "./analyze";
import { parseBook } from "./book";
import { tailoredFieldwork } from "./fieldwork";
import { manuscriptHtml } from "./format";
import { paceOf } from "./goals";
import { matchPublishers } from "./publishers";
import { quotePrint } from "./print";
import { sampleBook } from "./sample";
import { countWords, escapeHtml } from "./text";

const failures: string[] = [];

function check(name: string, condition: boolean, detail = ""): void {
  if (!condition) failures.push(detail ? `${name}: ${detail}` : name);
}

const sample = sampleBook("2026-11-29");
check("sample parses", parseBook(sample)?.title === "Salt Seat");
check("words", countWords("one two  three") === 3);
check("escape", escapeHtml(`<a href="x">`) === "&lt;a href=&quot;x&quot;&gt;");
check("html escapes body", !manuscriptHtml(sample, "manuscript").includes("<script"));

const suggestions = analyzeBook(sample).map((item) => item.id);
for (const id of ["next-scene", "premise-gap", "unnamed-role", "short-chapter", "soft-ending"]) {
  check(`suggestion ${id}`, suggestions.includes(id), suggestions.join(", "));
}

const field = tailoredFieldwork(sample).map((item) => item.catalogId);
check("run for office", field.includes("run-for-office"), field.join(", "));
check("thought leader", field.includes("thought-leader"), field.join(", "));

const literary = matchPublishers({ genre: "literary", words: 80000, comps: "" });
const romance = matchPublishers({ genre: "romance", words: 75000, comps: "" });
check("literary beats harlequin", literary[0].score > (literary.find((item) => item.publisher.name === "Harlequin")?.score ?? 99));
check("literary genre", literary[0].publisher.genres.includes("literary"), literary[0].publisher.name);
check("romance prefers harlequin", (romance.find((item) => item.publisher.name === "Harlequin")?.score ?? 0) > (romance.find((item) => item.publisher.name === "Graywolf Press")?.score ?? 99));

const quote = quotePrint({
  title: "Salt Seat",
  author: "Sample Author",
  trim: "6x9",
  binding: "paperback",
  paper: "cream",
  interior: "bw",
  quantity: 1,
  words: 90000,
});
check("pages", quote.pages === 300, String(quote.pages));
check("unit", quote.unitUsd === 6.45, String(quote.unitUsd));
check("shipping", quote.shippingUsd === 4.6, String(quote.shippingUsd));
check("total", quote.totalUsd === 11.05, String(quote.totalUsd));
check("spine", quote.spineIn === 0.75, String(quote.spineIn));

const thin = quotePrint({
  title: "Note",
  author: "A",
  trim: "5x8",
  binding: "paperback",
  paper: "white",
  interior: "bw",
  quantity: 2,
  words: 10,
});
check("minimum pages", thin.pages === 24, String(thin.pages));

const pace = paceOf(sample, "2026-11-29");
check("streak", pace.streak === 3, String(pace.streak));
check("today", pace.todayWords === 310, String(pace.todayWords));
check("rejects bad id", parseBook({ ...sample, id: "bad id" }) === null);

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("selfcheck ok");
console.log("suggestions", suggestions.join(", "));
console.log("fieldwork", field.join(", "));
console.log("words", sample.lastWords);
