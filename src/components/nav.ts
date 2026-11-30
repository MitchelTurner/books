export type View = "desk" | "manuscript" | "craft" | "fieldwork" | "goals" | "publishers" | "press";

export const VIEWS: { id: View; label: string }[] = [
  { id: "desk", label: "Desk" },
  { id: "manuscript", label: "Manuscript" },
  { id: "craft", label: "Craft" },
  { id: "fieldwork", label: "Fieldwork" },
  { id: "goals", label: "Goals" },
  { id: "publishers", label: "Publishers" },
  { id: "press", label: "Press" },
];

export function viewFromHash(hash: string): View {
  const id = hash.replace(/^#/, "");
  return VIEWS.some((view) => view.id === id) ? (id as View) : "desk";
}

export function usd(value: number): string {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function formatDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function download(filename: string, contents: string, type: string): void {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
