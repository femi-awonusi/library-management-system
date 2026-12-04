import { Navigate } from 'react-router-dom';

function AdminRoute({ children }) {
  const accessToken = localStorage.getItem('accessToken');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'LIBRARIAN') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default AdminRoute;