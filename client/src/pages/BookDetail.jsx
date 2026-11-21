
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      try {
        setLoading(true);
        setError('');

        const API_URL = import.meta.env.VITE_API_URL;

        if (!API_URL) {
          throw new Error('API URL is not configured.');
        }

        const response = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          throw new Error('Book not found.');
        }

        if (!response.ok) {
          throw new Error('Failed to fetch book details.');
        }

        const result = await response.json();
        setBook(result);

      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p>Loading book details...</p>;
  }

  if (error) {
    return (
      <main>
        <p role="alert">Error: {error}</p>
        <Link to="/">Back to Catalog</Link>
      </main>
    );
  }

  if (!book) {
    return (
      <main>
        <p>Book not found.</p>
        <Link to="/">Back to Catalog</Link>
      </main>
    );
  }

  return (
    <main className="book-detail">
      <Link to="/">← Back to Catalog</Link>

      <h1>{book.title}</h1>

      <p>
        <strong>Author:</strong> {book.author}
      </p>

      <p>
        <strong>Published:</strong> {book.publishedYear}
      </p>

      <p>
        <strong>Genre:</strong> {book.genre?.name || 'Uncategorized'}
      </p>

      {book.isbn && (
        <p>
          <strong>ISBN:</strong> {book.isbn}
        </p>
      )}
    </main>
  );
}

export default BookDetail;
