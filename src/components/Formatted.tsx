import type { Book, FormatPreset } from "../lib/types";
import { chapterIndex, isSceneBreak } from "../lib/format";
import { lastName } from "../lib/text";

export function Formatted({
  book,
  preset,
  chapterId,
}: {
  book: Book;
  preset: FormatPreset;
  chapterId: string | null;
}) {
  const chapters = chapterId ? book.chapters.filter((chapter) => chapter.id === chapterId) : book.chapters;
  const start = chapterId ? book.chapters.findIndex((chapter) => chapter.id === chapterId) : 0;
  return (
    <article className={`sheet sheet-${preset}`}>
      {preset === "manuscript" && (
        <p className="running">
          <span>{lastName(book.author)}</span>
          <span>{book.title}</span>
          <span>{Math.max(1, start + 1)}</span>
        </p>
      )}
      {chapters.map((chapter, index) => (
        <section className="chapter" key={chapter.id}>
          <p className="index">Chapter {chapterIndex(start + index)}</p>
          <h3>{chapter.title || "Untitled"}</h3>
          {chapter.body.split("\n").map((line, lineIndex) => {
            const trimmed = line.trim();
            if (!trimmed) return null;
            if (isSceneBreak(trimmed)) {
              return (
                <p className="break" key={lineIndex}>
                  #
                </p>
              );
            }
            return <p key={lineIndex}>{trimmed}</p>;
          })}
        </section>
      ))}
    </article>
  );
}
