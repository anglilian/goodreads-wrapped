"use client";
import { useBookData } from "@/hooks/useBookData";
import BookBackground from "@/components/ui/BookBackground";

export default function BackgroundContainer() {
  const { books, goodreadsYear } = useBookData();

  const currentBooks = books.filter(book => book.dateRead.getFullYear() === goodreadsYear);
  const seen = new Set<string>();
  const backgroundBooks = currentBooks.map(book => {
    if (!book.coverUrl) return book;
    if (seen.has(book.coverUrl)) return { ...book, coverUrl: undefined };
    seen.add(book.coverUrl);
    return book;
  });

  return <BookBackground books={backgroundBooks} />;
}
