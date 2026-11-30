import { useEffect, useMemo, useState } from "react";
import { BINDINGS, quotePrint, TRIMS, type BindingId, type InteriorId, type PaperId, type TrimId } from "../lib/print";
import { countBook, slug } from "../lib/text";
import type { Book } from "../lib/types";
import { manuscriptHtml } from "../lib/format";
import { download, usd } from "./nav";

type Ticket = {
  id: string;
  status: string;
  createdAt: string;
  spec: { title?: string; trim?: string; quantity?: number; binding?: string };
  quote: { totalUsd?: number; pages?: number; unitUsd?: number; shippingUsd?: number };
};

export function Press({ book }: { book: Book }) {
  const [trim, setTrim] = useState<TrimId>("6x9");
  const [binding, setBinding] = useState<BindingId>("paperback");
  const [paper, setPaper] = useState<PaperId>("cream");
  const [interior, setInterior] = useState<InteriorId>("bw");
  const [quantity, setQuantity] = useState(25);
  const [jobs, setJobs] = useState<Ticket[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [lastJob, setLastJob] = useState<unknown>(null);
  const words = countBook(book);
  const quote = useMemo(
    () =>
      quotePrint({
        title: book.title || "Untitled",
        author: book.author || "Author",
        trim,
        binding,
        paper,
        interior,
        quantity: Number.isFinite(quantity) ? quantity : 1,
        words,
      }),
    [book.title, book.author, trim, binding, paper, interior, quantity, words],
  );

  async function refresh() {
    const response = await fetch("/api/v1/print");
    if (!response.ok) return;
    const body = (await response.json()) as { jobs?: Ticket[] };
    setJobs(body.jobs ?? []);
  }

  useEffect(() => {
    void refresh().catch(() => setMessage("The press is keeping tickets in the browser only until the desk can save."));
  }, []);

  async function writeTicket() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/print", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: book.title,
          author: book.author,
          trim,
          binding,
          paper,
          interior,
          quantity,
          words,
          bookId: book.id,
        }),
      });
      const body = await response.json();
      setLastJob(body);
      if (!response.ok) {
        setMessage(typeof body.error === "string" ? body.error : "The ticket was not written.");
        return;
      }
      setMessage("Ticket written. Nothing was sent to a plant.");
      await refresh();
    } catch {
      setMessage("The press could not be reached. The price above is still the rate card.");
    } finally {
      setBusy(false);
    }
  }

  async function order(id: string) {
    const response = await fetch(`/api/v1/print/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "ordered" }),
    });
    const body: unknown = await response.json();
    if (response.ok) {
      setLastJob(body);
      setMessage("Marked ordered. It stays a ticket on this desk.");
      await refresh();
    }
  }

  const curl = `curl -X POST /api/v1/print \\
  -H 'content-type: application/json' \\
  -d '${JSON.stringify({ title: book.title, author: book.author, trim, binding, paper, interior, quantity, words })}'`;

  return (
    <div className="grid-2">
      <div>
        <header className="page-head">
          <p className="kicker">Folio Press</p>
          <h1>Print the book</h1>
          <p className="lede">
            A print-on-demand rate card and an API. Quotes are calculated here. A production plant is not connected, so
            a ticket stays on your desk.
          </p>
        </header>
        <div className="panel stack">
          <div className="quote-hero">
            <div className="trim-block" style={{ aspectRatio: `${quote.widthIn} / ${quote.heightIn}` }} />
            <div>
              <p className="money">{usd(quote.totalUsd)}</p>
              <p className="meta">
                {quote.pages} pages · spine {quote.spineIn} in · {usd(quote.unitUsd)} each · shipping {usd(quote.shippingUsd)}
              </p>
            </div>
          </div>
          <label className="field">
            <span>Trim</span>
            <select value={trim} onChange={(event) => setTrim(event.target.value as TrimId)}>
              {Object.entries(TRIMS).map(([id, item]) => (
                <option key={id} value={id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Binding</span>
            <select value={binding} onChange={(event) => setBinding(event.target.value as BindingId)}>
              {Object.entries(BINDINGS).map(([id, item]) => (
                <option key={id} value={id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Paper</span>
            <select value={paper} onChange={(event) => setPaper(event.target.value as PaperId)}>
              <option value="cream">Cream 60 lb</option>
              <option value="white">White 50 lb</option>
            </select>
          </label>
          <label className="field">
            <span>Interior</span>
            <select value={interior} onChange={(event) => setInterior(event.target.value as InteriorId)}>
              <option value="bw">Black and white</option>
              <option value="color">Color</option>
            </select>
          </label>
          <label className="field">
            <span>Copies</span>
            <input
              className="qty"
              type="number"
              min={1}
              max={200}
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
            />
          </label>
          <p className="meta">{words.toLocaleString()} words from the open manuscript. {quote.note}</p>
          <div className="row-actions">
            <button className="seal" type="button" onClick={() => void writeTicket()} disabled={busy || quantity < 1 || quantity > 200}>
              {busy ? "Writing the ticket" : "Write a print ticket"}
            </button>
            <button
              className="ghost"
              type="button"
              onClick={() => download(`${slug(book.title)}-interior.html`, manuscriptHtml(book, "paperback"), "text/html")}
            >
              Download interior
            </button>
          </div>
          {message && <p>{message}</p>}
        </div>
      </div>
      <div className="stack">
        <section className="panel">
          <p className="kicker">Tickets</p>
          <div className="tickets">
            {jobs.length === 0 && <p className="meta">No tickets yet.</p>}
            {jobs.map((job) => (
              <article className="ticket" key={job.id}>
                <header>
                  <h2>{job.spec.title || "Untitled"}</h2>
                  <span className="path">{job.status}</span>
                </header>
                <p className="meta">
                  {job.id} · {job.spec.binding} · {job.spec.trim} · {job.spec.quantity} copies ·{" "}
                  {typeof job.quote.totalUsd === "number" ? usd(job.quote.totalUsd) : ""}
                </p>
                {job.status === "quoted" && (
                  <button className="ghost" type="button" onClick={() => void order(job.id)}>
                    Mark ordered
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
        <section className="panel">
          <p className="kicker">API</p>
          <p>POST /api/v1/print prices a book and stores the ticket for the signed-in writer.</p>
          <pre className="api">{curl}</pre>
          <p className="meta">
            Also: GET /api/v1/print, GET /api/v1/print/{"{id}"}, POST that path with {`{ "status": "ordered" }`}, GET
            /api/v1/rate-card, GET /api/v1/openapi.json.
          </p>
          {lastJob !== null && (
            <>
              <p className="meta">Latest response. The ticket list above is the current status.</p>
              <pre className="api">{JSON.stringify(lastJob, null, 2)}</pre>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
