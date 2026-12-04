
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

  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenres() {
      try {
        setGenreLoading(true);
        setGenreError('');

        const API_URL = import.meta.env.VITE_API_URL;
        if (!API_URL) throw new Error('API URL is not configured.');

        const response = await fetch(`${API_URL}/genres`, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error('Failed to fetch genres.');

        const result = await response.json();
        setGenres(Array.isArray(result) ? result : []);
      } catch (err) {
        if (err.name !== 'AbortError') setGenreError(err.message);
      } finally {
        if (!controller.signal.aborted) setGenreLoading(false);
      }
    }

    fetchGenres();
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => setSearch(value), []);

  return (
    <>
      <Navbar />

      <main className="home-page">
        <header>
          <p className="hero-kicker">YOUR NEXT CHAPTER STARTS HERE</p>
          <h1>Discover your next favourite book.</h1>
          <p>
            Explore our collection, find stories that inspire you,
            and keep the books you love close at hand.
          </p>
        </header>

        <section className="catalog-controls" aria-label="Find books">
          <SearchBar onSearch={handleSearch} />

          <div className="genre-filter">
            <label htmlFor="genre-filter">Explore by genre</label>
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
          <p role="alert">Unable to load genres: {genreError}</p>
        )}

        <section aria-label="Library book collection">
          <div className="catalog-heading">
            <div>
              <p className="hero-kicker">THE COLLECTION</p>
              <h2>Browse the library</h2>
            </div>
          </div>

          <BookGrid genreId={genreId} search={search} />
        </section>
      </main>
    </>
  );
}

export default HomePage;
