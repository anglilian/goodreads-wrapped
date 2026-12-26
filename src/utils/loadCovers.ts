import type { Book } from "@/types/books";
import type { GoogleBooksResponse } from "@/types/api_response";

const pausedUntil = new Map<string, number>();
const openLibrary = "https://covers.openlibrary.org";
const googleBooks = "https://www.googleapis.com";

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>(resolve => {
    if (signal.aborted) return resolve();
    const timer = window.setTimeout(finish, Math.min(ms, 2147483647));
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    }
    signal.addEventListener("abort", finish);
  });
}

// Both providers sometimes return a valid URL for a missing image.
function hasArtwork(url: string, signal: AbortSignal) {
  return new Promise<boolean>(resolve => {
    if (signal.aborted) return resolve(false);
    const image = new Image();
    const timer = window.setTimeout(cancel, 8000);
    function finish(valid: boolean) {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      image.onload = image.onerror = null;
      resolve(valid);
    }
    function cancel() {
      finish(false);
      image.removeAttribute("src");
    }
    signal.addEventListener("abort", cancel);
    image.onload = () => finish(image.naturalWidth > 1 && image.naturalHeight > 1);
    image.onerror = cancel;
    image.src = url;
  });
}

type Artwork = { coverUrl: string; isbn?: string };

export async function loadCovers(
  books: Book[],
  signal: AbortSignal,
  onCover: (group: Book[], artwork: Artwork) => void
) {
  async function request(host: string, path: string, method = "GET") {
    if (signal.aborted || (pausedUntil.get(host) ?? 0) > Date.now()) return;
    try {
      const response = await fetch(host + path, {
        method,
        signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
      });
      if (response.status === 429) {
        const retry = response.headers.get("Retry-After");
        const until = retry && !Number.isFinite(Number(retry))
          ? Date.parse(retry)
          : Date.now() + Number(retry) * 1000;
        pausedUntil.set(host, Math.max(
          pausedUntil.get(host) ?? 0, Date.now() + 2000, until || 0,
          retry ? 0 : Date.now() + 60000
        ));
      }
      if (response.ok) return response;
    } catch {
      // Continue with the other source after a network error or timeout.
    }
  }

  async function google(query: string): Promise<Artwork | undefined> {
    const response = await request(googleBooks, "/books/v1/volumes?q=" + encodeURIComponent(query));
    if (!response) return;
    const data: GoogleBooksResponse | undefined = await response.json().catch(() => undefined);
    for (const { volumeInfo } of data?.items?.slice(0, 3) ?? []) {
      const coverUrl = volumeInfo?.imageLinks?.thumbnail?.replace(/^http:/, "https:").replace("&edge=curl", "");
      if (coverUrl && await hasArtwork(coverUrl, signal)) {
        const isbn = volumeInfo?.industryIdentifiers?.find(
          id => id.type === "ISBN_10" || id.type === "ISBN_13"
        )?.identifier;
        return { coverUrl, isbn };
      }
    }
  }

  async function lookup(book: Book, retry: boolean): Promise<Artwork | undefined> {
    if (!retry && book.coverUrl && await hasArtwork(book.coverUrl, signal)) {
      return { coverUrl: book.coverUrl };
    }
    if (book.isbn) {
      const path = "/b/isbn/" + encodeURIComponent(book.isbn) + "-M.jpg";
      const response = await request(openLibrary, path, "HEAD");
      if (response && await hasArtwork(openLibrary + path, signal)) {
        return { coverUrl: openLibrary + path };
      }
      const result = await google("isbn:" + book.isbn);
      if (result) return result;
    }
    const title = book.title.replace(/\s*\([^)]*\)/g, "").trim();
    return google(`intitle:${title} inauthor:${book.author}`);
  }

  const groups = new Map<string, Book[]>();
  for (const book of books) {
    const key = book.isbn || JSON.stringify([book.title, book.author]);
    const group = groups.get(key) ?? [];
    group.push(book);
    groups.set(key, group);
  }

  // Finish the initial sweep before retrying misses. No upload-wide deadline.
  async function sweep(retry: boolean) {
    const queue = Array.from(groups.entries()).values();
    async function worker() {
      while (!signal.aborted) {
        const next = queue.next();
        if (next.done) return;
        const [key, group] = next.value;
        const book = group[0];
        const artwork = await lookup(book, retry);
        if (artwork && !signal.aborted) {
          groups.delete(key);
          onCover(group, { coverUrl: artwork.coverUrl, isbn: book.isbn || artwork.isbn || "" });
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
  }

  await sweep(false);
  if (groups.size && !signal.aborted) {
    const resume = Math.max(Date.now() + 2000, pausedUntil.get(googleBooks) ?? 0,
      pausedUntil.get(openLibrary) ?? 0);
    await wait(resume - Date.now(), signal);
    await sweep(true);
  }
}
