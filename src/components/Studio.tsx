"use client";

import { useEffect, useRef, useState } from "react";
import { analyzeBook } from "../lib/analyze";
import { parseBook } from "../lib/book";
import { tailoredFieldwork } from "../lib/fieldwork";
import { matchPublishers } from "../lib/publishers";
import { sampleBook } from "../lib/sample";
import { countBook, withWritingProgress } from "../lib/text";
import type { Book } from "../lib/types";
import { Craft } from "./Craft";
import { Desk } from "./Desk";
import { FieldworkView } from "./FieldworkView";
import { Goals } from "./Goals";
import { Manuscript } from "./Manuscript";
import { VIEWS, viewFromHash, type View } from "./nav";
import { Press } from "./Press";
import { PublishersView } from "./PublishersView";

const LIBRARY = "folio.library.v1";
const ACTIVE = "folio.active";
const DELETED = "folio.deleted";

type Sync = "local" | "saving" | "saved" | "offline";
type Me = { name: string; kind: string; simulated: boolean };

export function Studio() {
  const [ready, setReady] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [activeId, setActiveId] = useState("");
  const [view, setView] = useState<View>("desk");
  const [sync, setSync] = useState<Sync>("local");
  const [me, setMe] = useState<Me | null>(null);
  const [focusChapterId, setFocusChapterId] = useState<string | null>(null);
  const booksRef = useRef(books);
  const dirty = useRef(new Set<string>());
  const revision = useRef(new Map<string, number>());
  booksRef.current = books;

  useEffect(() => {
    const applyHash = () => setView(viewFromHash(location.hash));
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    let cancel = false;
    const stored = readLibrary();
    const deleted = new Set(readDeleted());
    void (async () => {
      let remote: Book[] = [];
      let profile: Me | null = null;
      try {
        const [meResponse, booksResponse] = await Promise.all([fetch("/api/me"), fetch("/api/books")]);
        if (meResponse.ok) profile = (await meResponse.json()) as Me;
        if (booksResponse.ok) {
          const body = (await booksResponse.json()) as { books?: unknown[] };
          remote = (body.books ?? []).map(parseBook).filter((book): book is Book => book !== null);
        }
      } catch {
        profile = null;
      }
      if (cancel) return;
      const localBooks = stored ?? [];
      let shelf = mergeBooks(localBooks, remote, deleted);
      if (shelf.length === 0 && stored === null) shelf = [sampleBook()];
      dirty.current = new Set(
        shelf
          .filter((book) => {
            const found = remote.find((item) => item.id === book.id);
            return !found || Date.parse(book.updatedAt) > Date.parse(found.updatedAt);
          })
          .map((book) => book.id),
      );
      const savedActive = localStorage.getItem(ACTIVE);
      setMe(profile);
      setActiveId(savedActive && shelf.some((book) => book.id === savedActive) ? savedActive : shelf[0]?.id ?? "");
      setBooks(shelf);
      setReady(true);
      for (const id of deleted) {
        if (remote.some((book) => book.id === id)) void fetch(`/api/books/${id}`, { method: "DELETE" });
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(LIBRARY, JSON.stringify(books));
    if (activeId) localStorage.setItem(ACTIVE, activeId);
  }, [books, activeId, ready]);

  useEffect(() => {
    if (!ready || dirty.current.size === 0) return;
    const ids = [...dirty.current];
    const timer = window.setTimeout(() => {
      for (const id of ids) {
        const book = booksRef.current.find((item) => item.id === id);
        if (!book) {
          dirty.current.delete(id);
          continue;
        }
        const sent = revision.current.get(id) ?? 0;
        setSync("saving");
        void fetch(`/api/books/${book.id}`, {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(book),
        })
          .then((response) => {
            if (!response.ok) throw new Error("save");
            if ((revision.current.get(id) ?? 0) === sent) dirty.current.delete(id);
            setSync("saved");
          })
          .catch(() => setSync("offline"));
      }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [books, ready]);

  function edit(id: string, recipe: (book: Book) => Book) {
    revision.current.set(id, (revision.current.get(id) ?? 0) + 1);
    dirty.current.add(id);
    setBooks((current) =>
      current.map((book) => {
        if (book.id !== id) return book;
        const drafted = recipe(book);
        const progressed = withWritingProgress(book, drafted);
        return { ...progressed, updatedAt: new Date().toISOString() };
      }),
    );
  }

  function select(id: string) {
    setActiveId(id);
  }

  function create(book: Book) {
    revision.current.set(book.id, 1);
    dirty.current.add(book.id);
    setBooks((current) => [book, ...current]);
    setActiveId(book.id);
  }

  function remove(id: string) {
    const deleted = readDeleted();
    if (!deleted.includes(id)) {
      deleted.push(id);
      localStorage.setItem(DELETED, JSON.stringify(deleted.slice(-200)));
    }
    dirty.current.delete(id);
    void fetch(`/api/books/${id}`, { method: "DELETE" });
    const remaining = booksRef.current.filter((book) => book.id !== id);
    setBooks(remaining);
    setActiveId((currentId) => (currentId === id ? remaining[0]?.id ?? "" : currentId));
  }

  function go(next: View) {
    if (location.hash !== `#${next}`) location.hash = next;
    setView(next);
  }

  const book = books.find((item) => item.id === activeId) ?? books[0] ?? null;
  const suggestion = book ? analyzeBook(book)[0] ?? null : null;
  const assignment = book ? tailoredFieldwork(book)[0] ?? null : null;
  const publisher = book
    ? matchPublishers({ genre: book.genre, words: countBook(book), comps: book.comps }).find((item) => item.score >= 6) ??
      null
    : null;

  if (!ready) {
    return (
      <div className="boot">
        <p className="kicker">Folio</p>
        <p>Opening the desk.</p>
      </div>
    );
  }

  return (
    <div className="studio">
      <aside className="rail">
        <div className="mark">
          <strong>Folio</strong>
          <span>A desk for a book</span>
        </div>
        <nav>
          {VIEWS.map((item) => (
            <button key={item.id} type="button" aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="rail-foot">
          {book && (
            <p className="rail-count">
              <b>{countBook(book).toLocaleString()}</b>
              words in {book.title}
            </p>
          )}
          {me?.simulated && <p className="rail-note">Local preview. The reader on this machine is simulated.</p>}
          {me && !me.simulated && (
            <p className="rail-note">{me.kind === "key" ? `Key: ${me.name}` : me.name}</p>
          )}
        </div>
      </aside>
      <div className="workspace">
        <header className="top">
          <label>
            <span className="kicker">Open book</span>
            <select
              value={book?.id ?? ""}
              onChange={(event) => select(event.target.value)}
              aria-label="Open book"
            >
              {books.length === 0 && <option value="">No books yet</option>}
              {books.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <p className="sync">{syncLabel(sync)}</p>
        </header>
        <div className="workspace-body">
          {view === "desk" && (
            <Desk
              book={book}
              books={books}
              suggestion={suggestion}
              assignment={assignment}
              publisher={publisher}
              onOpen={go}
              onSelect={select}
              onCreate={create}
              onEdit={(recipe) => book && edit(book.id, recipe)}
              onDelete={remove}
            />
          )}
          {!book && view !== "desk" && (
            <div className="page-head">
              <p className="kicker">Shelf</p>
              <h1>Start a book first</h1>
              <p>The other desks read the manuscript on the shelf.</p>
              <button className="seal" type="button" onClick={() => go("desk")}>
                Go to the shelf
              </button>
            </div>
          )}
          {book && view === "manuscript" && (
            <Manuscript book={book} focusChapterId={focusChapterId} onEdit={(recipe) => edit(book.id, recipe)} />
          )}
          {book && view === "craft" && (
            <Craft
              book={book}
              onOpenChapter={(id) => {
                setFocusChapterId(id);
                go("manuscript");
              }}
            />
          )}
          {book && view === "fieldwork" && <FieldworkView book={book} onEdit={(recipe) => edit(book.id, recipe)} />}
          {book && view === "goals" && <Goals book={book} onEdit={(recipe) => edit(book.id, recipe)} />}
          {book && view === "publishers" && <PublishersView book={book} />}
          {book && view === "press" && <Press book={book} />}
        </div>
      </div>
    </div>
  );
}

function syncLabel(sync: Sync): string {
  if (sync === "saving") return "Saving";
  if (sync === "saved") return "Saved";
  if (sync === "offline") return "Kept in this browser";
  return "On this browser";
}

function readLibrary(): Book[] | null {
  const raw = localStorage.getItem(LIBRARY);
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map(parseBook).filter((book): book is Book => book !== null);
  } catch {
    return [];
  }
}

function readDeleted(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(DELETED) ?? "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function mergeBooks(local: Book[], remote: Book[], deleted: Set<string>): Book[] {
  const map = new Map<string, Book>();
  for (const book of local) {
    if (!deleted.has(book.id)) map.set(book.id, book);
  }
  for (const book of remote) {
    if (deleted.has(book.id)) continue;
    const existing = map.get(book.id);
    if (!existing || Date.parse(book.updatedAt) > Date.parse(existing.updatedAt)) map.set(book.id, book);
  }
  return [...map.values()].sort((a, b) => a.title.localeCompare(b.title));
}
