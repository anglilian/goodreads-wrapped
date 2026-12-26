import type { Book } from "@/types/books";

// Months are 1–12. Keep the sample relative to the same year as the recap.
function demoBook(
  year: number, month: number, day: number, isbn: string,
  title: string, author: string, rating: number, numPages: number,
  coverIsbn = isbn
): Book {
  return {
    isbn, title, author, rating, numPages,
    dateRead: new Date(year, month - 1, day),
    coverUrl: `https://covers.openlibrary.org/b/isbn/${coverIsbn}-M.jpg`,
  };
}

export const getDemoBooks = (year: number): Book[] => [
  demoBook(year, 10, 19, "0470941529", "The Advantage: Why Organizational Health Trumps Everything Else In Business (J-B Lencioni Series)", "Patrick Lencioni", 4, 216),
  demoBook(year, 9, 19, "1989025757", "The Advice Trap: Be Humble, Stay Curious & Change the Way You Lead Forever", "Michael Bungay Stanier", 3, 224),
  demoBook(year, 9, 3, "067001690X", "The Grapes of Wrath", "John Steinbeck", 5, 536),
  demoBook(year, 8, 27, "1250391237", "Careless People: A Cautionary Tale of Power, Greed, and Lost Idealism", "Sarah Wynn-Williams", 5, 382),
  demoBook(year, 8, 12, "1250789060", "Light from Uncommon Stars", "Ryka Aoki", 4, 372),
  demoBook(year, 7, 29, "0553392956", "Assassin's Fate (The Fitz and the Fool, #3)", "Robin Hobb", 4, 847),
  demoBook(year, 8, 2, "052565609X", "Finding the Mother Tree: Discovering the Wisdom of the Forest", "Suzanne Simard", 0, 348),
  demoBook(year, 6, 26, "0358099765", "Die with Zero: Getting All You Can from Your Money and Your Life", "Bill Perkins", 4, 225),
  demoBook(year, 6, 17, "0007444230", "Fool's Quest (The Fitz and The Fool, #2)", "Robin Hobb", 4, 753, "0553392921"),
  demoBook(year, 5, 14, "1732891001", "Gap Selling: Getting the Customer to Yes: How Problem-Centric Selling Increases Sales by Changing Everything You Know About Relationships, Overcoming Objections, Closing and Price", "Keenan", 4, 262),
  demoBook(year, 3, 20, "1473215293", "The Lost Metal (Mistborn, #7)", "Brandon Sanderson", 3, 507, "0765391198"),
  demoBook(year, 3, 20, "1398506680", "The 4 Disciplines of Execution: Revised and Updated", "Chris McChesney", 5, 336, "145162705X"),
  demoBook(year, 2, 1, "1473208289", "The Bands of Mourning (Mistborn, #6)", "Brandon Sanderson", 4, 448, "0765378574"),
  demoBook(year, 1, 31, "0062979973", "Liftoff: Elon Musk and the Desperate Early Days That Launched SpaceX", "Eric Berger", 4, 288),
  demoBook(year, 1, 17, "1473208246", "Shadows of Self (Mistborn, #5)", "Brandon Sanderson", 4, 375, "0765378558"),
  demoBook(year - 1, 12, 14, "0544456254", "Peak: Secrets from the New Science of Expertise", "K. Anders Ericsson", 5, 336),
  demoBook(year - 1, 11, 22, "1954118902", "Forest Euphoria: The Abounding Queerness of Nature", "Patricia Ononiwu Kaishian", 4, 255),
  demoBook(year - 1, 10, 30, "1668072246", "The Serviceberry: Abundance and Reciprocity in the Natural World", "Robin Wall Kimmerer", 3, 112),
  demoBook(year - 1, 9, 21, "0374109281", "Beautyland", "Marie-Helene Bertino", 4, 327),
  demoBook(year - 1, 8, 28, "1399622765", "The Wedding People", "Alison Espach", 4, 369),
  demoBook(year - 1, 8, 4, "1405204265", "The Tao of Pooh", "Benjamin Hoff", 3, 176),
  demoBook(year - 1, 6, 29, "0593657519", "Empire of AI: Dreams and Nightmares in Sam Altman's OpenAI", "Karen Hao", 3, 501),
  demoBook(year - 1, 5, 26, "140003065X", "A Fine Balance", "Rohinton Mistry", 4, 603),
  demoBook(year - 1, 4, 1, "1668023482", "Abundance", "Ezra Klein", 5, 304),
  demoBook(year - 1, 1, 4, "1644453150", "Taiwan Travelogue", "Yáng Shuāng-zǐ", 5, 298),
];

export const mockGenreAnalysis = {
  genre: "fantasy",
  isbns: ["1250789060", "0553392956", "0007444230", "1473215293", "1473208289", "1473208246"],
};
