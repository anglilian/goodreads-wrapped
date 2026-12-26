import type { Book } from "@/types/books";
import type { GoogleBooksResponse } from "@/types/api_response";

const pausedUntil = new Map<string, number>();

// Cover art is optional. Bound the entire upload's wait, including fallbacks.
export async function loadCovers(books: Book[]) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  const { signal } = controller;

  async function request(url: string, method = "GET") {
    const host = new URL(url).host;
    if (signal.aborted || (pausedUntil.get(host) ?? 0) > Date.now()) return;
    try {
      const response = await fetch(url, { method, signal });
      if (response.status === 429) {
        const retry = response.headers.get("Retry-After");
        const until = retry && !Number.isFinite(Number(retry))
          ? Date.parse(retry)
          : Date.now() + Number(retry) * 1000;
        pausedUntil.set(host, Math.max(Date.now() + 60000, until || 0));
      }
      if (response.ok) return response;
    } catch {
      // A timeout or unavailable cover service must not block reading stats.
    }
  }

  async function google(query: string) {
    const response = await request(
      "https://www.googleapis.com/books/v1/volumes?q=" + encodeURIComponent(query)
    );
    if (!response) return;
    const data: GoogleBooksResponse | undefined = await response.json().catch(() => undefined);
    return data?.items?.[0]?.volumeInfo;
  }

  async function lookup(book: Book) {
    if (book.isbn) {
      const url = `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(book.isbn)}-M.jpg`;
      const response = await request(url, "HEAD");
      if (response && Number(response.headers.get("content-length")) > 1000) {
        return { coverUrl: url };
      }
    }

    let info = book.isbn ? await google("isbn:" + book.isbn) : undefined;
    if (!info?.imageLinks?.thumbnail) {
      const title = book.title.replace(/\s*\([^)]*\)/g, "").trim();
      info = await google(`intitle:${title} inauthor:${book.author}`);
    }
    const isbn = book.isbn || info?.industryIdentifiers?.find(
      id => id.type === "ISBN_10" || id.type === "ISBN_13"
    )?.identifier || "";
    const coverUrl = info?.imageLinks?.thumbnail?.replace(/^http:/, "https:").replace("&edge=curl", "");
    return { isbn, coverUrl };
  }

  const groups = new Map<string, Book[]>();
  for (const book of books) {
    const key = book.isbn || JSON.stringify([book.title, book.author]);
    const group = groups.get(key) ?? [];
    group.push(book);
    groups.set(key, group);
  }
  const queue = groups.values();
  async function worker() {
    while (!signal.aborted) {
      const next = queue.next();
      if (next.done) return;
      const result = await lookup(next.value[0]);
      for (const book of next.value) Object.assign(book, result);
    }
  }

  try {
    await Promise.all([worker(), worker(), worker()]);
  } finally {
    clearTimeout(timer);
  }
}
