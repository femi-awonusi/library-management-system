
import { useEffect, useState } from 'react';

function SearchBar({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(searchTerm.trim());
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm, onSearch]);

  return (
    <div className="search-bar">
      <input
        type="text"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search by book title or author..."
        aria-label="Search books by title or author"
      />
    </div>
  );
}

export default SearchBar;
