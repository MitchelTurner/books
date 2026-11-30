import { useState } from "react";
import { matchPublishers, pathLabel, QUERY_RESOURCES, type Path } from "../lib/publishers";
import { countBook } from "../lib/text";
import { genreLabel, type Book } from "../lib/types";

type Filter = "matched" | "open" | "all";

export function PublishersView({ book }: { book: Book }) {
  const [filter, setFilter] = useState<Filter>("matched");
  const words = countBook(book);
  const matches = matchPublishers({ genre: book.genre, words, comps: book.comps });
  const visible = matches.filter((match) => {
    if (filter === "all") return true;
    if (filter === "open") return match.publisher.path !== "agent" && match.score >= 6;
    return match.score >= 6;
  });
  return (
    <div>
      <header className="page-head">
        <p className="kicker">Publishers</p>
        <h1>Where {book.title} might go</h1>
        <p className="lede">
          A reading list for {genreLabel(book.genre).toLowerCase()} at {words.toLocaleString()} words, not a promise
          anyone will buy it. Guidelines change. Open the publisher’s own page before you send a query.
        </p>
      </header>
      <div className="chips" style={{ marginBottom: "0.9rem" }}>
        {(
          [
            ["matched", "Genre matches"],
            ["open", "Reads writers directly"],
            ["all", "Whole list"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" className="ghost" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="stack-list">
        {visible.map((match) => (
          <article className="pub" key={match.publisher.name}>
            <div className="pub-top">
              <h2>{match.publisher.name}</h2>
              <span className="path">{pathLabel(match.publisher.path as Path)}</span>
            </div>
            <p>{match.publisher.note}</p>
            <ul className="reasons">
              {match.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            <p>
              <a href={match.publisher.url} target="_blank" rel="noopener noreferrer">
                {match.publisher.url.replace(/^https:\/\//, "")}
              </a>
            </p>
          </article>
        ))}
        {visible.length === 0 && (
          <article className="slip">
            <h2>No house on this list buys that shape yet</h2>
            <p>Try the whole list, or change the genre on the desk once you know what the book is.</p>
          </article>
        )}
      </div>
      <section className="panel" style={{ marginTop: "1rem" }}>
        <p className="kicker">If the house wants an agent</p>
        <ul className="reasons">
          {QUERY_RESOURCES.map((resource) => (
            <li key={resource.url}>
              <a href={resource.url} target="_blank" rel="noopener noreferrer">
                {resource.name}
              </a>
              . {resource.note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
