
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, addBook, removeBook } = useReadingList();

  const isInReadingList = readingList.some(
    (item) => item.id === book.id
  );

  function handleReadingList() {
    if (isInReadingList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <article className="book-card">
      <div className="book-card-cover" aria-hidden="true">
        <span>{book.title?.charAt(0)?.toUpperCase() || 'B'}</span>
      </div>

      <div className="book-card-content">
        <span className="book-genre">
          {book.genre?.name || book.genre || 'Uncategorized'}
        </span>

        <h3>{book.title}</h3>

        <p><strong>Author:</strong> {book.author}</p>
        <p><strong>Published:</strong> {book.publishedYear}</p>

        <Link to={`/books/${book.id}`} className="book-details-link">
          Explore book →
        </Link>

        <button
          type="button"
          onClick={handleReadingList}
          aria-label={
            isInReadingList
              ? `Remove ${book.title} from reading list`
              : `Add ${book.title} to reading list`
          }
        >
          {isInReadingList
            ? 'Remove from Reading List'
            : 'Add to Reading List'}
        </button>
      </div>
    </article>
  );
}

export default BookCard;
