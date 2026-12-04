
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;
  const accessToken = localStorage.getItem('accessToken');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      try {
        setLoading(true);
        setError('');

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

        setBook(await response.json());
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
  }, [id, API_URL]);

  async function fetchReviews() {
    try {
      setReviewsLoading(true);

      const response = await fetch(
        `${API_URL}/books/${id}/reviews`,
      );

      if (!response.ok) {
        throw new Error('Failed to load reviews.');
      }

      const result = await response.json();

      setReviews(result.reviews);
      setAverageRating(result.averageRating);
      setTotalReviews(result.totalReviews);
    } catch (err) {
      setReviewMessage(err.message);
    } finally {
      setReviewsLoading(false);
    }
  }

  useEffect(() => {
    fetchReviews();
  }, [id]);

  async function handleSubmitReview(event) {
    event.preventDefault();
    setReviewMessage('');

    if (!accessToken) {
      setReviewMessage('Please log in to submit a review.');
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_URL}/books/${id}/reviews`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            rating: Number(rating),
            comment,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to submit review.',
        );
      }

      setComment('');
      setRating('5');
      setReviewMessage('Your review was submitted successfully.');

      await fetchReviews();
    } catch (err) {
      setReviewMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  }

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

      <hr />

      <section>
        <h2>Book Reviews & Ratings</h2>

        <p>
          <strong>Average Rating:</strong>{' '}
          {averageRating > 0 ? `${averageRating} / 5 ⭐` : 'No ratings yet'}
        </p>

        <p>Total Reviews: {totalReviews}</p>

        <h3>Reader Reviews</h3>

        {reviewsLoading ? (
          <p>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review this book.</p>
        ) : (
          reviews.map((review) => (
            <article key={review.id}>
              <p>
                <strong>{review.user?.name || 'Reader'}</strong>
              </p>

              <p>
                {'⭐'.repeat(review.rating)} ({review.rating}/5)
              </p>

              {review.comment && <p>{review.comment}</p>}

              <hr />
            </article>
          ))
        )}
      </section>

      <section>
        <h3>Write a Review</h3>

        {accessToken ? (
          <form onSubmit={handleSubmitReview}>
            <label htmlFor="rating">Your Rating</label>

            <select
              id="rating"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
            >
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Very Good</option>
              <option value="3">3 - Good</option>
              <option value="2">2 - Fair</option>
              <option value="1">1 - Poor</option>
            </select>

            <br />

            <label htmlFor="comment">Your Comment (optional)</label>

            <textarea
              id="comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Share your thoughts about this book..."
            />

            <br />

            <button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <p>
            <Link to="/login">Log in</Link> to write a review.
          </p>
        )}

        {reviewMessage && <p role="status">{reviewMessage}</p>}
      </section>
    </main>
  );
}

export default BookDetail;
