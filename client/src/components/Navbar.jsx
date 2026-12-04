
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function Navbar() {
  const { readingList } = useReadingList();
  const navigate = useNavigate();

  const accessToken = localStorage.getItem('accessToken');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  function handleLogout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-changed'));
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        Library Management System
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>

        <Link to="/space-booking">Book a Space</Link>

        <Link to="/reading-list">
          Reading List ({readingList.length})
        </Link>

        {user?.role === 'LIBRARIAN' && (
          <Link to="/admin">Admin Dashboard</Link>
        )}

        {accessToken ? (
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
