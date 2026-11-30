import { useState, type FormEvent } from "react";
import type { Suggestion } from "../lib/analyze";
import { blankBook } from "../lib/book";
import type { FieldAssignment } from "../lib/fieldwork";
import { paceOf } from "../lib/goals";
import type { PublisherMatch } from "../lib/publishers";
import { countBook, localISODate } from "../lib/text";
import { GENRES, genreLabel, type Book, type GenreId } from "../lib/types";
import { spineColor, type View } from "./nav";

export function Desk({
  book,
  books,
  suggestion,
  assignment,
  publisher,
  onOpen,
  onSelect,
  onCreate,
  onEdit,
  onDelete,
}: {
  book: Book | null;
  books: Book[];
  suggestion: Suggestion | null;
  assignment: FieldAssignment | null;
  publisher: PublisherMatch | null;
  onOpen: (view: View) => void;
  onSelect: (id: string) => void;
  onCreate: (book: Book) => void;
  onEdit: (recipe: (book: Book) => Book) => void;
  onDelete: (id: string) => void;
}) {
  const [creating, setCreating] = useState(book === null);
  const [confirming, setConfirming] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    author: book && !book.sample ? book.author : "",
    genre: "literary" as GenreId,
    premise: "",
  });
  const pace = book ? paceOf(book, localISODate()) : null;

  function create(event: FormEvent) {
    event.preventDefault();
    if (!draft.title.trim()) return;
    onCreate(blankBook(draft));
    setDraft({ title: "", author: draft.author, genre: draft.genre, premise: "" });
    setCreating(false);
  }

  return (
    <div className="desk">
      <div>
        {book ? (
          <>
            <p className="kicker">{book.sample ? "Sample manuscript" : genreLabel(book.genre)}</p>
            <h1 className="book-title">{book.title}</h1>
            <p className="by">by {book.author}</p>
            <p className="premise">
              {book.premise || "Add a premise. Craft, fieldwork, and the publisher list all read it."}
            </p>
            <div className="desk-actions">
              <button className="seal" type="button" onClick={() => onOpen("manuscript")}>
                Continue writing
              </button>
              <button className="ghost" type="button" onClick={() => onOpen("craft")}>
                Read the notes
              </button>
            </div>
            {pace && (
              <dl className="stats">
                <div>
                  <dt>Words</dt>
                  <dd>
                    {pace.written.toLocaleString()} <span>/ {book.targetWords.toLocaleString()}</span>
                  </dd>
                </div>
                <div>
                  <dt>Today</dt>
                  <dd>
                    {pace.todayWords.toLocaleString()} <span>/ {book.dailyGoal.toLocaleString()}</span>
                  </dd>
                </div>
                <div>
                  <dt>Streak</dt>
                  <dd>
                    {pace.streak} <span>{pace.streak === 1 ? "day" : "days"}</span>
                  </dd>
                </div>
              </dl>
            )}
            <form
              className="about"
              onSubmit={(event) => {
                event.preventDefault();
              }}
            >
              <label className="field">
                <span>Title</span>
                <input value={book.title} onChange={(event) => onEdit((item) => ({ ...item, title: event.target.value }))} />
              </label>
              <label className="field">
                <span>Author</span>
                <input
                  value={book.author}
                  onChange={(event) => onEdit((item) => ({ ...item, author: event.target.value }))}
                />
              </label>
              <label className="field">
                <span>Genre</span>
                <select
                  value={book.genre}
                  onChange={(event) => onEdit((item) => ({ ...item, genre: event.target.value as GenreId }))}
                >
                  {GENRES.map((genre) => (
                    <option key={genre.id} value={genre.id}>
                      {genre.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Premise</span>
                <textarea
                  value={book.premise}
                  onChange={(event) => onEdit((item) => ({ ...item, premise: event.target.value }))}
                />
              </label>
              <label className="field">
                <span>Comparable books</span>
                <input
                  value={book.comps}
                  onChange={(event) => onEdit((item) => ({ ...item, comps: event.target.value }))}
                />
              </label>
            </form>
            <div className="row-actions">
              {confirming ? (
                <>
                  <button className="ghost" type="button" onClick={() => onDelete(book.id)}>
                    Remove {book.title}
                  </button>
                  <button className="texty" type="button" onClick={() => setConfirming(false)}>
                    Keep it
                  </button>
                </>
              ) : (
                <button className="texty" type="button" onClick={() => setConfirming(true)}>
                  Remove from the shelf
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="kicker">Empty shelf</p>
            <h1 className="book-title">Start a book</h1>
            <p className="premise">The other desks read whatever is on the shelf. Begin with a title and a premise.</p>
          </>
        )}
      </div>
      <aside className="slips">
        <article className="slip">
          <p className="kicker">Craft</p>
          <h2>{suggestion?.title ?? "Write the first scene"}</h2>
          <p>{suggestion?.idea ?? "A scene where someone wants a thing they can be refused."}</p>
          <button className="texty" type="button" onClick={() => onOpen("craft")}>
            All the notes
          </button>
        </article>
        <article className="slip">
          <p className="kicker">Fieldwork</p>
          <h2>{assignment?.title ?? "Leave the desk"}</h2>
          <p>{assignment?.why ?? "Do something in the world the draft is only describing."}</p>
          <button className="texty" type="button" onClick={() => onOpen("fieldwork")}>
            Assignments
          </button>
        </article>
        <article className="slip">
          <p className="kicker">Publisher</p>
          <h2>{publisher?.publisher.name ?? "Finish more of the draft"}</h2>
          <p>{publisher?.reasons[0] ?? "The list waits on a genre."}</p>
          <button className="texty" type="button" onClick={() => onOpen("publishers")}>
            The list
          </button>
        </article>
      </aside>
      <section className="shelf">
        <h2>Shelf</h2>
        <div className="spines">
          {books.map((item) => (
            <button
              key={item.id}
              type="button"
              className="spine"
              style={{ background: spineColor(item.id) }}
              aria-pressed={item.id === book?.id}
              onClick={() => onSelect(item.id)}
            >
              {item.title}
            </button>
          ))}
          <button className="spine spine-new" type="button" onClick={() => setCreating((value) => !value)}>
            New
          </button>
        </div>
        <p className="meta">
          {book ? `${countBook(book).toLocaleString()} words in the open book.` : "No open book."}{" "}
          {book?.sample ? "Salt Seat is a sample, so the desk is not empty. Replace it when you want." : ""}
        </p>
        {creating && (
          <form className="about" onSubmit={create}>
            <label className="field">
              <span>Title</span>
              <input
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Author</span>
              <input value={draft.author} onChange={(event) => setDraft({ ...draft, author: event.target.value })} />
            </label>
            <label className="field">
              <span>Genre</span>
              <select
                value={draft.genre}
                onChange={(event) => setDraft({ ...draft, genre: event.target.value as GenreId })}
              >
                {GENRES.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Premise</span>
              <textarea
                value={draft.premise}
                onChange={(event) => setDraft({ ...draft, premise: event.target.value })}
              />
            </label>
            <button className="seal" type="submit">
              Put it on the shelf
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
