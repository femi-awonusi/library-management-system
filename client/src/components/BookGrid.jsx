
import { useEffect, useState } from 'react';
import BookCard from './BookCard';

function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      try {
        setLoading(true);
        setError('');

        const params = new URLSearchParams();

        if (genreId) {
          params.append('genreId', genreId);
        }

        if (search) {
          params.append('search', search);
        }

        const API_URL = import.meta.env.VITE_API_URL;

        if (!API_URL) {
          throw new Error('API URL is not configured.');
        }

        const response = await fetch(
          `${API_URL}/books?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch books.');
        }

        const result = await response.json();

        setBooks(
          Array.isArray(result.data) ? result.data : []
        );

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

    fetchBooks();

    return () => controller.abort();

  }, [genreId, search]);

  if (loading) {
    return <p>Loading books...</p>;
  }

  if (error) {
    return <p role="alert">Error: {error}</p>;
  }

  if (books.length === 0) {
    return <p>No books found.</p>;
  }

  return (
    <section className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  );
}

export default BookGrid;
