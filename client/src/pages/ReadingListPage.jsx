import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { useReadingList } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, clearList } = useReadingList();

  return (
    <>
      <Navbar />

      <main className="home-page">
        <header>
          <h1>My Reading List</h1>
          <p>
            Keep track of the books you want to read.
          </p>
        </header>

        {readingList.length === 0 ? (
          <section>
            <h2>Your reading list is empty</h2>
            <p>
              Explore the catalogue and add books to your
              personal reading list.
            </p>

            <Link to="/">
              Browse Books
            </Link>
          </section>
        ) : (
          <section>
            <div className="section-header">
              <h2>
                Saved Books ({readingList.length})
              </h2>

              <button type="button" onClick={clearList}>
                Clear Reading List
              </button>
            </div>

            <div className="book-grid">
              {readingList.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

export default ReadingListPage;