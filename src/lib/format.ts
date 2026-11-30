import type { Book, FormatPreset } from "./types";
import { countWords, escapeHtml, lastName } from "./text";

const INDEX = [
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
  "Twenty",
];

export function chapterIndex(index: number): string {
  return INDEX[index] ?? String(index + 1);
}

export function isSceneBreak(line: string): boolean {
  return /^(#|\*{3}|—{2,}|-{3})$/.test(line.trim());
}

export function manuscriptPages(words: number): number {
  return Math.max(1, Math.ceil(words / 250));
}

export function plainText(book: Book): string {
  const lines = [
    book.title.toUpperCase(),
    `by ${book.author}`,
    "",
  ];
  book.chapters.forEach((chapter, index) => {
    lines.push("", `Chapter ${chapterIndex(index)}`, chapter.title, "");
    lines.push(chapter.body.trim());
  });
  lines.push("", `# ${countWords(book.chapters.map((chapter) => chapter.body).join(" "))} words`);
  return lines.join("\n");
}

export function manuscriptHtml(book: Book, preset: FormatPreset): string {
  const chapters = book.chapters
    .map((chapter, index) => {
      const paragraphs = chapter.body
        .split("\n")
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return "";
          if (isSceneBreak(trimmed)) return `<p class="break">#</p>`;
          return `<p>${escapeHtml(trimmed)}</p>`;
        })
        .join("\n");
      return `<section><p class="index">Chapter ${chapterIndex(index)}</p><h2>${escapeHtml(chapter.title)}</h2>${paragraphs}</section>`;
    })
    .join("\n");
  const header =
    preset === "manuscript"
      ? `<header class="running"><span>${escapeHtml(lastName(book.author))}</span><span>${escapeHtml(book.title.toUpperCase())}</span><span class="page"></span></header>`
      : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(book.title)}</title>
<style>
  @page { margin: 1in; }
  body { margin: 0; color: #111; }
  .sheet { padding: 0.2in; }
  .sheet-manuscript { font-family: "Courier New", Courier, monospace; font-size: 12pt; line-height: 2; }
  .sheet-manuscript p { text-indent: 0.5in; margin: 0; }
  .sheet-paperback, .sheet-reading { font-family: Georgia, "Times New Roman", serif; }
  .sheet-paperback { font-size: 11.5pt; line-height: 1.45; text-align: justify; }
  .sheet-paperback p { text-indent: 1.15em; margin: 0; }
  .sheet-reading { font-size: 13pt; line-height: 1.55; max-width: 38rem; }
  .sheet-reading p { margin: 0 0 0.8em; }
  h2 { text-align: center; font-weight: normal; margin: 2.4em 0 1.4em; }
  .index { text-align: center; text-indent: 0 !important; letter-spacing: 0.14em; text-transform: uppercase; font-size: 0.78em; }
  .break { text-align: center; text-indent: 0 !important; }
  .running { display: flex; justify-content: space-between; font-family: "Courier New", monospace; font-size: 12pt; margin-bottom: 2em; }
  section p:first-of-type { text-indent: 0; }
</style>
</head>
<body>
<article class="sheet sheet-${preset}">
${header}
<h1 style="text-align:center;font-weight:normal">${escapeHtml(book.title)}</h1>
<p style="text-align:center;text-indent:0">by ${escapeHtml(book.author)}</p>
${chapters}
</article>
</body>
</html>`;
}
