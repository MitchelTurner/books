import { analyzeBook } from "../lib/analyze";
import type { Book } from "../lib/types";

export function Craft({ book, onOpenChapter }: { book: Book; onOpenChapter: (id: string) => void }) {
  const suggestions = analyzeBook(book);
  return (
    <div>
      <header className="page-head">
        <p className="kicker">Craft</p>
        <h1>Notes on the story</h1>
        <p className="lede">
          Ideas for the draft in front of you. They are editorial guesses made from the sentences, the premise, and the
          shape of the chapters.
        </p>
      </header>
      <div className="stack-list">
        {suggestions.map((suggestion) => (
          <article className="slip" key={suggestion.id}>
            <p className="kicker">{suggestion.kind}</p>
            <h2>{suggestion.title}</h2>
            <p>{suggestion.observation}</p>
            <p>{suggestion.idea}</p>
            {suggestion.chapterId && (
              <button className="texty" type="button" onClick={() => onOpenChapter(suggestion.chapterId!)}>
                Open the chapter
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
