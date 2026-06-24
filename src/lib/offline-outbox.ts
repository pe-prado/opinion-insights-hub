// Offline outbox for survey submissions.
// Persists pending payloads in localStorage and flushes them when the browser
// reports it is back online. In this prototype "sending" is simulated with a
// short delay so we can demo the offline → online sync flow end-to-end.

export type OutboxItem = {
  id: string;
  surveyTitle: string;
  interviewerId: string;
  elapsedSeconds: number;
  answers: Record<string, unknown>;
  queuedAt: number; // epoch ms
  attempts: number;
};

const KEY = "coleta.outbox.v1";

type Listener = (items: OutboxItem[]) => void;
const listeners = new Set<Listener>();

function read(): OutboxItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as OutboxItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: OutboxItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l(items));
}

export function getOutbox(): OutboxItem[] {
  return read();
}

export function subscribeOutbox(l: Listener): () => void {
  listeners.add(l);
  l(read());
  return () => {
    listeners.delete(l);
  };
}

export function enqueueSubmission(
  payload: Omit<OutboxItem, "id" | "queuedAt" | "attempts">,
): OutboxItem {
  const item: OutboxItem = {
    ...payload,
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    queuedAt: Date.now(),
    attempts: 0,
  };
  const next = [...read(), item];
  write(next);
  return item;
}

// Simulated network call. In a real app this would POST to the backend.
async function sendOne(item: OutboxItem): Promise<void> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error("offline");
  }
  await new Promise((r) => setTimeout(r, 600));
  // 100% success in the prototype.
}

let flushing = false;

export async function flushOutbox(): Promise<{ sent: number; failed: number }> {
  if (flushing) return { sent: 0, failed: 0 };
  flushing = true;
  let sent = 0;
  let failed = 0;
  try {
    let items = read();
    for (const item of [...items]) {
      try {
        await sendOne(item);
        items = items.filter((x) => x.id !== item.id);
        write(items);
        sent += 1;
      } catch {
        failed += 1;
        items = items.map((x) =>
          x.id === item.id ? { ...x, attempts: x.attempts + 1 } : x,
        );
        write(items);
        break; // stop on first failure; will retry on next online event
      }
    }
  } finally {
    flushing = false;
  }
  return { sent, failed };
}

let installed = false;
export function installAutoSync() {
  if (typeof window === "undefined" || installed) return;
  installed = true;

  const tryFlush = () => {
    if (navigator.onLine) void flushOutbox();
  };

  window.addEventListener("online", tryFlush);
  // also try on focus in case the online event was missed
  window.addEventListener("focus", tryFlush);
  // initial attempt on load
  setTimeout(tryFlush, 1000);
}
