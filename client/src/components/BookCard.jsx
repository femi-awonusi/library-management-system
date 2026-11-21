
import { Link } from 'react-router-dom';

function BookCard({ book }) {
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
        <strong>Genre:</strong> {book.genre?.name || book.genre || 'Uncategorized'}
      </p>

      <Link to={`/books/${book.id}`}>
        View Details
      </Link>
    </article>
  );
}

export default BookCard;
