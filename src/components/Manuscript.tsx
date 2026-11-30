import { useEffect, useState } from "react";
import { manuscriptHtml, manuscriptPages, plainText } from "../lib/format";
import { countBook, countWords, slug } from "../lib/text";
import type { Book, CardKind, FormatPreset } from "../lib/types";
import { download } from "./nav";
import { Formatted } from "./Formatted";

const FORMATS: { id: FormatPreset; label: string }[] = [
  { id: "manuscript", label: "Manuscript" },
  { id: "paperback", label: "Paperback" },
  { id: "reading", label: "Reading" },
];

type Selection = { type: "chapter"; id: string } | { type: "card"; id: string };

export function Manuscript({
  book,
  focusChapterId,
  onEdit,
}: {
  book: Book;
  focusChapterId: string | null;
  onEdit: (recipe: (book: Book) => Book) => void;
}) {
  const [selection, setSelection] = useState<Selection>({ type: "chapter", id: book.chapters[0]?.id ?? "" });
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"chapter" | "book">("chapter");

  useEffect(() => {
    setSelection({ type: "chapter", id: book.chapters[0]?.id ?? "" });
    setQuery("");
  }, [book.id]);

  useEffect(() => {
    if (focusChapterId && book.chapters.some((chapter) => chapter.id === focusChapterId)) {
      setSelection({ type: "chapter", id: focusChapterId });
    }
    // Only when a craft note opens a chapter, not on each keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusChapterId, book.id]);

  const chapter = selection.type === "chapter" ? book.chapters.find((item) => item.id === selection.id) : null;
  const card = selection.type === "card" ? book.cards.find((item) => item.id === selection.id) : null;
  const needle = query.trim().toLowerCase();
  const visibleChapters = book.chapters.filter(
    (item) => !needle || item.title.toLowerCase().includes(needle) || item.body.toLowerCase().includes(needle),
  );
  const visibleCards = book.cards.filter(
    (item) => !needle || item.title.toLowerCase().includes(needle) || item.body.toLowerCase().includes(needle),
  );

  function addChapter() {
    const id = crypto.randomUUID();
    onEdit((item) => ({
      ...item,
      chapters: [...item.chapters, { id, title: `Chapter ${item.chapters.length + 1}`, body: "" }],
    }));
    setSelection({ type: "chapter", id });
  }

  function addCard(kind: CardKind) {
    const id = crypto.randomUUID();
    const title = kind === "character" ? "New person" : kind === "place" ? "New place" : "New thread";
    onEdit((item) => ({ ...item, cards: [...item.cards, { id, kind, title, body: "" }] }));
    setSelection({ type: "card", id });
  }

  function move(direction: -1 | 1) {
    if (!chapter) return;
    onEdit((item) => {
      const index = item.chapters.findIndex((entry) => entry.id === chapter.id);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= item.chapters.length) return item;
      const chapters = item.chapters.slice();
      const [removed] = chapters.splice(index, 1);
      chapters.splice(next, 0, removed);
      return { ...item, chapters };
    });
  }

  function removeSelection() {
    if (chapter && book.chapters.length > 1) {
      const index = book.chapters.findIndex((item) => item.id === chapter.id);
      const fallback = book.chapters[index - 1] ?? book.chapters[index + 1];
      onEdit((item) => ({ ...item, chapters: item.chapters.filter((entry) => entry.id !== chapter.id) }));
      if (fallback) setSelection({ type: "chapter", id: fallback.id });
    }
    if (card) {
      onEdit((item) => ({ ...item, cards: item.cards.filter((entry) => entry.id !== card.id) }));
      setSelection({ type: "chapter", id: book.chapters[0].id });
    }
  }

  const words = countBook(book);
  return (
    <div className="manuscript">
      <aside className="binder">
        <div className="binder-head">
          <h2>Binder</h2>
          <button className="texty" type="button" onClick={addChapter}>
            Add chapter
          </button>
        </div>
        <input
          className="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the book"
          aria-label="Search the book"
        />
        <p className="kind">Chapters</p>
        <ul>
          {visibleChapters.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="item"
                aria-current={chapter?.id === item.id}
                onClick={() => setSelection({ type: "chapter", id: item.id })}
              >
                <span>{item.title || "Untitled"}</span>
                <small>{countWords(item.body)}</small>
              </button>
            </li>
          ))}
        </ul>
        <p className="kind">People, places, threads</p>
        <ul>
          {visibleCards.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="item"
                aria-current={card?.id === item.id}
                onClick={() => setSelection({ type: "card", id: item.id })}
              >
                <span>{item.title || "Untitled"}</span>
                <small>{item.kind}</small>
              </button>
            </li>
          ))}
        </ul>
        <div className="row-actions">
          <button className="texty" type="button" onClick={() => addCard("character")}>
            Person
          </button>
          <button className="texty" type="button" onClick={() => addCard("place")}>
            Place
          </button>
          <button className="texty" type="button" onClick={() => addCard("thread")}>
            Thread
          </button>
        </div>
      </aside>
      <section className="editor">
        {chapter && (
          <>
            <div className="editor-head">
              <input
                aria-label="Chapter title"
                value={chapter.title}
                onChange={(event) => {
                  const title = event.target.value;
                  onEdit((item) => ({
                    ...item,
                    chapters: item.chapters.map((entry) => (entry.id === chapter.id ? { ...entry, title } : entry)),
                  }));
                }}
              />
            </div>
            <textarea
              className="writing"
              aria-label="Chapter text"
              value={chapter.body}
              spellCheck
              onChange={(event) => {
                const body = event.target.value;
                onEdit((item) => ({
                  ...item,
                  chapters: item.chapters.map((entry) => (entry.id === chapter.id ? { ...entry, body } : entry)),
                }));
              }}
            />
            <div className="editor-foot">
              <span>
                {countWords(chapter.body).toLocaleString()} in this chapter · {words.toLocaleString()} in the book
              </span>
              <span className="row-actions">
                <button className="texty" type="button" onClick={() => move(-1)}>
                  Up
                </button>
                <button className="texty" type="button" onClick={() => move(1)}>
                  Down
                </button>
                <button className="texty" type="button" onClick={removeSelection}>
                  Remove
                </button>
              </span>
            </div>
          </>
        )}
        {card && (
          <>
            <div className="editor-head">
              <input
                aria-label="Note title"
                value={card.title}
                onChange={(event) => {
                  const title = event.target.value;
                  onEdit((item) => ({
                    ...item,
                    cards: item.cards.map((entry) => (entry.id === card.id ? { ...entry, title } : entry)),
                  }));
                }}
              />
            </div>
            <p className="meta">Note — {card.kind}. Not counted in the manuscript.</p>
            <textarea
              className="writing"
              aria-label="Note"
              value={card.body}
              onChange={(event) => {
                const body = event.target.value;
                onEdit((item) => ({
                  ...item,
                  cards: item.cards.map((entry) => (entry.id === card.id ? { ...entry, body } : entry)),
                }));
              }}
            />
            <div className="editor-foot">
              <span>{card.kind}</span>
              <button className="texty" type="button" onClick={removeSelection}>
                Remove
              </button>
            </div>
          </>
        )}
      </section>
      <aside className="preview">
        <div className="preview-head">
          <h2>Format</h2>
          <div className="segment">
            <button
              type="button"
              className="ghost"
              aria-pressed={scope === "chapter"}
              onClick={() => setScope("chapter")}
            >
              Chapter
            </button>
            <button type="button" className="ghost" aria-pressed={scope === "book"} onClick={() => setScope("book")}>
              Book
            </button>
          </div>
        </div>
        <div className="segment" style={{ margin: "0.55rem 0" }}>
          {FORMATS.map((format) => (
            <button
              key={format.id}
              type="button"
              className="ghost"
              aria-pressed={book.format === format.id}
              onClick={() => onEdit((item) => ({ ...item, format: format.id }))}
            >
              {format.label}
            </button>
          ))}
        </div>
        <div className="preview-scroll">
          <Formatted book={book} preset={book.format} chapterId={scope === "chapter" ? chapter?.id ?? null : null} />
        </div>
        <div className="preview-foot">
          <span>
            {book.format === "manuscript"
              ? `${manuscriptPages(words)} manuscript pages`
              : `${book.format === "paperback" ? "Paperback" : "Reading"} preview`}
          </span>
          <span className="row-actions">
            <button
              className="texty"
              type="button"
              onClick={() => download(`${slug(book.title)}-manuscript.html`, manuscriptHtml(book, book.format), "text/html")}
            >
              HTML
            </button>
            <button
              className="texty"
              type="button"
              onClick={() => download(`${slug(book.title)}.txt`, plainText(book), "text/plain")}
            >
              Text
            </button>
          </span>
        </div>
      </aside>
    </div>
  );
}
