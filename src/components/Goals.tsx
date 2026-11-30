import { paceOf, recentDays } from "../lib/goals";
import { localISODate } from "../lib/text";
import type { Book } from "../lib/types";
import { formatDay } from "./nav";

export function Goals({ book, onEdit }: { book: Book; onEdit: (recipe: (book: Book) => Book) => void }) {
  const today = localISODate();
  const pace = paceOf(book, today);
  const days = recentDays(book.log, today);
  const max = Math.max(book.dailyGoal, ...days.map((day) => day.words), 1);
  const forecast =
    pace.remaining === 0
      ? "The draft is at the length you set."
      : pace.daysLeft === null
        ? `At ${book.dailyGoal.toLocaleString()} words a day, you finish on ${formatDay(pace.finishDate)}.`
        : pace.daysLeft < 0
          ? `The deadline was ${formatDay(book.deadline)}. ${pace.remaining.toLocaleString()} words are still unwritten.`
          : pace.onTrack
            ? `The deadline needs ${pace.neededPerDay?.toLocaleString()} words a day. Your goal of ${book.dailyGoal.toLocaleString()} covers it. At that pace you finish on ${formatDay(pace.finishDate)}.`
            : `The deadline needs ${pace.neededPerDay?.toLocaleString()} words a day. Your goal is ${book.dailyGoal.toLocaleString()}. Raise the goal or move the date.`;

  return (
    <div className="grid-2">
      <div>
        <header className="page-head">
          <p className="kicker">Goals</p>
          <h1>The pace</h1>
          <p className="forecast">{forecast}</p>
        </header>
        <dl className="stats">
          <div>
            <dt>Today</dt>
            <dd>
              {pace.todayWords.toLocaleString()} <span>/ {book.dailyGoal.toLocaleString()}</span>
            </dd>
          </div>
          <div>
            <dt>Remaining</dt>
            <dd>{pace.remaining.toLocaleString()}</dd>
          </div>
          <div>
            <dt>Streak</dt>
            <dd>
              {pace.streak} <span>{pace.streak === 1 ? "day" : "days"}</span>
            </dd>
          </div>
        </dl>
        <div className="panel" style={{ marginTop: "1rem" }}>
          <p className="kicker">Words written, last 14 days</p>
          <div className="bars" aria-label="Words written, last 14 days">
            {days.map((day) => (
              <div className="bar-col" key={day.date}>
                <div
                  className={day.date === today ? "bar today" : "bar"}
                  style={{ height: `${Math.max(2, (day.words / max) * 100)}%` }}
                  title={`${day.date}: ${day.words} words`}
                />
                <span>{day.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>
        {pace.onTrack === false && pace.neededPerDay !== null && pace.remaining > 0 && (
          <button
            className="seal"
            type="button"
            style={{ marginTop: "0.9rem" }}
            onClick={() => onEdit((item) => ({ ...item, dailyGoal: Math.max(50, pace.neededPerDay ?? item.dailyGoal) }))}
          >
            Set the daily goal to {pace.neededPerDay.toLocaleString()}
          </button>
        )}
      </div>
      <div className="stack">
        <form
          className="panel stack"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <label className="field">
            <span>Finished length</span>
            <input
              type="number"
              min={1000}
              max={500000}
              value={book.targetWords}
              onChange={(event) => onEdit((item) => ({ ...item, targetWords: Number(event.target.value) }))}
            />
          </label>
          <label className="field">
            <span>Daily words</span>
            <input
              type="number"
              min={50}
              max={20000}
              value={book.dailyGoal}
              onChange={(event) => onEdit((item) => ({ ...item, dailyGoal: Number(event.target.value) }))}
            />
          </label>
          <label className="field">
            <span>Deadline</span>
            <input
              type="date"
              value={book.deadline}
              onChange={(event) => onEdit((item) => ({ ...item, deadline: event.target.value }))}
            />
          </label>
        </form>
        <div className="panel">
          <p className="kicker">Milestones</p>
          <ul className="checks">
            {book.milestones.map((milestone) => (
              <li key={milestone.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={milestone.done}
                    onChange={(event) => {
                      const done = event.target.checked;
                      onEdit((item) => ({
                        ...item,
                        milestones: item.milestones.map((entry) =>
                          entry.id === milestone.id ? { ...entry, done } : entry,
                        ),
                      }));
                    }}
                  />
                  <span>{milestone.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
