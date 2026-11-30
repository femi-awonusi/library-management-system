
import { useCallback, useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';
import Navbar from '../components/Navbar';

function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreLoading, setGenreLoading] = useState(true);
  const [genreError, setGenreError] = useState('');

  // Fetch available genres when the page loads
  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenres() {
      try {
        setGenreLoading(true);
        setGenreError('');

        const API_URL = import.meta.env.VITE_API_URL;

        if (!API_URL) {
          throw new Error('API URL is not configured.');
        }

        const response = await fetch(`${API_URL}/genres`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Failed to fetch genres.');
        }

        const result = await response.json();

        setGenres(Array.isArray(result) ? result : []);

      } catch (err) {
        if (err.name !== 'AbortError') {
          setGenreError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setGenreLoading(false);
        }
      }
    }

    fetchGenres();

    return () => controller.abort();
  }, []);

  // Keep the callback stable for SearchBar's debounce effect
  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <>
      <Navbar />

      <main className="home-page">
        <header>
          <h1>Library Catalog</h1>
          <p>Browse and discover books in our library.</p>
        </header>

        <section className="catalog-controls">
          <SearchBar onSearch={handleSearch} />

          <div className="genre-filter">
            <label htmlFor="genre-filter">
              Filter by genre:
            </label>

            <select
              id="genre-filter"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
              disabled={genreLoading || Boolean(genreError)}
            >
              <option value="">All Genres</option>

              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        {genreError && (
          <p role="alert">
            Unable to load genres: {genreError}
          </p>
        )}

        <BookGrid genreId={genreId} search={search} />
      </main>
    </>
  );
}

export default HomePage;
