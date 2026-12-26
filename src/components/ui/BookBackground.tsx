import { useState } from "react";
import type { Book } from "@/types/books";

const colours = ["#284c59", "#88483b", "#485539", "#594361", "#976728"];

function BackgroundBook({ book, index }: { book: Book; index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md shadow-md">
      <div
        className="absolute inset-0 flex flex-col items-center justify-between p-3 text-center text-white"
        style={{ backgroundColor: colours[index % colours.length] }}
      >
        <span className="line-clamp-4 font-merriweather text-sm font-bold sm:text-xl">
          {book.title.split(/: | \(/)[0]}
        </span>
        <span className="line-clamp-2 text-xs uppercase tracking-wide">{book.author}</span>
      </div>
      {book.coverUrl && !failed && (
        <img
          src={book.coverUrl}
          alt={book.title}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
          onLoad={({ currentTarget }) => {
            if (currentTarget.naturalWidth <= 1) setFailed(true);
          }}
        />
      )}
    </div>
  );
}

export default function BookBackground({ books }: { books: Book[] }) {
  if (!books.length) return null;

  const renderBook = (book: Book, index: number) => (
    <BackgroundBook key={JSON.stringify([index, book.title, book.coverUrl])} book={book} index={index} />
  );

  if (books.length < 9) {
    return (
      <div aria-hidden="true" className="fixed inset-0 -z-10 flex items-center justify-center overflow-hidden">
        <div className="grid w-full max-w-3xl grid-cols-3 gap-4">
          {books.map(renderBook)}
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 flex justify-center overflow-hidden p-2">
      <div className="flex h-full w-full max-w-2xl gap-4">
        {[0, 1, 2].map(column => {
          const items = books.filter((_, i) => i % 3 === column);
          return (
            <div key={column} className="column">
              <div
                className="vertical-scroll"
                style={{ animationDuration: `${17 + items.length}s` }}
              >
                {/* Repeat the full column only for the seamless animation loop. */}
                {[0, 1].map(copy => (
                  <div key={copy} className="grid gap-4">
                    {items.map((book, i) => renderBook(book, i * 3 + column))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
