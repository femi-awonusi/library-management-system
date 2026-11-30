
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
      <h3>{book.title}</h3>

      <p>
        <strong>Author:</strong> {book.author}
      </p>

      <p>
        <strong>Published:</strong> {book.publishedYear}
      </p>

      <p>
        <strong>Genre:</strong>{' '}
        {book.genre?.name || book.genre || 'Uncategorized'}
      </p>

      <Link to={`/books/${book.id}`}>
        View Details
      </Link>

      <button type="button" onClick={handleReadingList}>
        {isInReadingList ? 'Remove from Reading List' : 'Add to Reading List'}
      </button>
    </article>
  );
}

export default BookCard;
