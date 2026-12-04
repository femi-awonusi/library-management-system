
import { useState } from 'react';

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    spaceId: '1',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');

    const token = localStorage.getItem('accessToken');

    if (!token) {
      setMessage('Please log in before booking a space.');
      return;
    }

    const startDateTime = new Date(
      `${formData.date}T${formData.startTime}`
    );

    const endDateTime = new Date(
      `${formData.date}T${formData.endTime}`
    );

    if (endDateTime <= startDateTime) {
      setMessage('End time must be later than start time.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/bookings`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            spaceId: Number(formData.spaceId),
            startTime: startDateTime.toISOString(),
            endTime: endDateTime.toISOString(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Booking failed. Please try again.';

        throw new Error(errorMessage);
      }

      setMessage(
        `Booking created successfully! Status: ${data.status}.`
      );
    } catch (error) {
      setMessage(error.message || 'Unable to create booking.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="booking-page">
      <h1>Book a Library Space</h1>
      <p>Complete the form to request a library space.</p>

      {message && <p role="status">{message}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="spaceId">Select Space</label>
          <select
            id="spaceId"
            name="spaceId"
            value={formData.spaceId}
            onChange={handleChange}
            required
          >
            <option value="1">Main Reading Room</option>
          </select>
        </div>

        <div>
          <label htmlFor="date">Booking Date</label>
          <input
            id="date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            min={new Date().toLocaleDateString('en-CA')}
            required
          />
        </div>

        <div>
          <label htmlFor="startTime">Start Time</label>
          <input
            id="startTime"
            type="time"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="endTime">End Time</label>
          <input
            id="endTime"
            type="time"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Booking'}
        </button>
      </form>
    </main>
  );
}

export default SpaceBookingPage;
