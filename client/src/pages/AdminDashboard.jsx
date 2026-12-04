
import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';

const API_URL = import.meta.env.VITE_API_URL;

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('accessToken');

  async function fetchAdminData(endpoint) {
    const response = await fetch(`${API_URL}/admin/${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Unable to load admin data.');
    }

    return result;
  }

  async function loadData() {
    try {
      setLoading(true);
      setError('');
      setMessage('');

      if (activeTab === 'requests') {
        const data = await fetchAdminData('borrow-requests');
        setRequests(data);
      } else {
        const data = await fetchAdminData('bookings');
        setBookings(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [activeTab]);

  async function updateRequest(id, status) {
    try {
      setError('');
      setMessage('');

      const response = await fetch(
        `${API_URL}/admin/borrow-requests/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to update request.');
      }

      setMessage(`Borrow request #${id} updated to ${status}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(value) {
    return new Date(value).toLocaleString();
  }

  return (
    <>
      <Navbar />

      <main className="admin-page">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">LIBRARIAN WORKSPACE</p>
            <h1>Admin Dashboard</h1>
            <p>Manage borrow requests and review library bookings.</p>
          </div>
        </header>

        <div className="admin-tabs">
          <button
            className={activeTab === 'requests' ? 'active' : ''}
            onClick={() => setActiveTab('requests')}
          >
            Borrow Requests
          </button>

          <button
            className={activeTab === 'bookings' ? 'active' : ''}
            onClick={() => setActiveTab('bookings')}
          >
            Space Bookings
          </button>
        </div>

        {message && (
          <p className="admin-message" role="status">{message}</p>
        )}

        {error && (
          <p className="admin-error" role="alert">{error}</p>
        )}

        {loading ? (
          <p className="admin-loading">Loading records...</p>
        ) : activeTab === 'requests' ? (
          <section className="admin-section">
            <h2>Borrow Requests ({requests.length})</h2>

            {requests.length === 0 ? (
              <p>No borrow requests found.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Patron</th>
                      <th>Book</th>
                      <th>Request Date</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Fine</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {requests.map((request) => (
                      <tr key={request.id}>
                        <td>
                          {request.user?.name}
                          <small>{request.user?.email}</small>
                        </td>
                        <td>{request.book?.title}</td>
                        <td>{formatDate(request.requestDate)}</td>
                        <td>{formatDate(request.dueDate)}</td>
                        <td>
                          <span className={`status-badge ${request.status.toLowerCase()}`}>
                            {request.status}
                          </span>
                        </td>
                        <td>{Number(request.fineAmount).toFixed(2)}</td>
                        <td>
                          <div className="admin-actions">
                            {request.status === 'PENDING' && (
                              <>
                                <button
                                  className="action-approve"
                                  onClick={() => updateRequest(request.id, 'APPROVED')}
                                >
                                  Approve
                                </button>

                                <button
                                  className="action-reject"
                                  onClick={() => updateRequest(request.id, 'REJECTED')}
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {request.status === 'APPROVED' && (
                              <button
                                className="action-return"
                                onClick={() => updateRequest(request.id, 'RETURNED')}
                              >
                                Mark Returned
                              </button>
                            )}

                            {['REJECTED', 'RETURNED'].includes(request.status) && (
                              <span>Completed</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="admin-section">
            <h2>Space Bookings ({bookings.length})</h2>

            {bookings.length === 0 ? (
              <p>No space bookings found.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Patron</th>
                      <th>Space</th>
                      <th>Location</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          {booking.user?.name}
                          <small>{booking.user?.email}</small>
                        </td>
                        <td>{booking.space?.name}</td>
                        <td>{booking.space?.location || '—'}</td>
                        <td>{formatDate(booking.startTime)}</td>
                        <td>{formatDate(booking.endTime)}</td>
                        <td>
                          <span className={`status-badge ${booking.status.toLowerCase()}`}>
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}

export default AdminDashboard;
