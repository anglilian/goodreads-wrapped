import React from "react";

interface BookCoverCarouselProps {
  books: {
    coverUrl: string;
    title: string;
    author: string;
  }[];
}

function Cover({ book, size }: { book: BookCoverCarouselProps["books"][number]; size: string }) {
  if (!book.coverUrl) {
    return (
      <div className={`${size} flex items-center justify-center overflow-hidden rounded-md bg-background p-2 text-center text-sm`}>
        <span className="line-clamp-6">{book.title}</span>
      </div>
    );
  }
  return (
    <img
      src={book.coverUrl}
      alt={`${book.title} by ${book.author}`}
      title={`${book.title} by ${book.author}`}
      className={`${size} object-cover rounded-md shadow-md`}
      loading="lazy"
    />
  );
}

const BookCoverCarousel = ({ books }: BookCoverCarouselProps) => {
  // If 2 or fewer covers, show static view
  if (books.length <= 2) {
    return (
      <div className="flex justify-center gap-4 p-4">
        {books.map((book, index) => (
          <div key={index} className="flex-shrink-0">
            <Cover book={book} size="h-48 w-32" />
          </div>
        ))}
      </div>
    );
  }

  const duplicatedBooks = [...books, ...books];

  // Calculate animation duration based on number of books
  // Base duration of 10s for 3 books, add 2s for each additional book
  const getAnimationDuration = () => {
    const baseDuration = 10;
    const durationPerBook = 2;
    const duration = baseDuration + (books.length - 3) * durationPerBook;
    return `${duration}s`;
  };

  return (
    <div className="relative overflow-hidden w-full max-auto max-w-4xl">
      {/* Left fade overlay */}
      <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-r from-background to-transparent z-10" />

      <div
        className="horizontal-scroll"
        style={{
          animationDuration: getAnimationDuration(),
        }}
      >
        {duplicatedBooks.map((book, index) => (
          <div key={`${book.coverUrl}-${index}`} className="flex-shrink-0">
            <Cover book={book} size="h-52 w-36" />
          </div>
        ))}
      </div>

      {/* Right fade overlay */}
      <div className="absolute right-0 top-0 h-full w-2 bg-gradient-to-l from-background to-transparent z-10" />
    </div>
  );
};

export default BookCoverCarousel;
