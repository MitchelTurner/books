import { CATALOG, tailoredFieldwork, type FieldAssignment } from "../lib/fieldwork";
import type { AssignmentStatus, Book } from "../lib/types";

export function FieldworkView({ book, onEdit }: { book: Book; onEdit: (recipe: (book: Book) => Book) => void }) {
  const tailored = tailoredFieldwork(book);
  const shownIds = new Set(tailored.map((item) => item.catalogId));
  const pinned = book.assignments.flatMap((assignment) => {
    if (assignment.status === "open" || shownIds.has(assignment.catalogId)) return [];
    const entry = CATALOG.find((item) => item.id === assignment.catalogId);
    if (!entry) return [];
    return [
      {
        catalogId: entry.id,
        title: entry.title,
        detail: entry.detail,
        why: entry.why,
        effort: entry.effort,
        fit: "stretch" as const,
        score: 0,
      },
    ];
  });
  const shown = [...tailored, ...pinned];
  const statusOf = (catalogId: string): AssignmentStatus =>
    book.assignments.find((item) => item.catalogId === catalogId)?.status ?? "open";

  function setStatus(catalogId: string, status: AssignmentStatus) {
    onEdit((item) => {
      const assignments = item.assignments.filter((entry) => entry.catalogId !== catalogId);
      assignments.push({ catalogId, status });
      return { ...item, assignments };
    });
  }

  return (
    <div>
      <header className="page-head">
        <p className="kicker">Fieldwork</p>
        <h1>Leave the desk</h1>
        <p className="lede">
          Things to go and do so the story has been in a room. Run for a small office. Talk to a thought leader who
          would argue with the book. The list is ranked from this manuscript.
        </p>
      </header>
      <div className="stack-list">
        {shown.map((assignment) => (
          <AssignmentCard
            key={assignment.catalogId}
            assignment={assignment}
            status={statusOf(assignment.catalogId)}
            onStatus={setStatus}
          />
        ))}
      </div>
      <details className="catalog">
        <summary>Every assignment, including the stretches</summary>
        <div className="stack-list" style={{ marginTop: "0.8rem" }}>
          {CATALOG.map((entry) => (
            <article className="slip" key={entry.id}>
              <h2>{entry.title}</h2>
              <p>{entry.detail}</p>
              <p className="meta">{entry.effort}</p>
              <button className="texty" type="button" onClick={() => setStatus(entry.id, "doing")}>
                Add to this book
              </button>
            </article>
          ))}
        </div>
      </details>
    </div>
  );
}

function AssignmentCard({
  assignment,
  status,
  onStatus,
}: {
  assignment: FieldAssignment;
  status: AssignmentStatus;
  onStatus: (id: string, status: AssignmentStatus) => void;
}) {
  return (
    <article className="slip">
      <p className="kicker">
        {assignment.fit === "close" ? "Close fit" : "Stretch"} · {status === "open" ? "Not started" : status}
      </p>
      <h2>{assignment.title}</h2>
      <p>{assignment.detail}</p>
      <p>{assignment.why}</p>
      <p className="meta">{assignment.effort}</p>
      <div className="row-actions">
        <button className="ghost" type="button" aria-pressed={status === "doing"} onClick={() => onStatus(assignment.catalogId, "doing")}>
          Doing this
        </button>
        <button className="ghost" type="button" aria-pressed={status === "done"} onClick={() => onStatus(assignment.catalogId, "done")}>
          Done
        </button>
        {status !== "open" && (
          <button className="texty" type="button" onClick={() => onStatus(assignment.catalogId, "open")}>
            Reset
          </button>
        )}
      </div>
    </article>
  );
}
