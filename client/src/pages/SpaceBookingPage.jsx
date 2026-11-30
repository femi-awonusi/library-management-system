import { useState } from 'react';

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setMessage('Booking form submitted successfully (demo only).');
  }

  return (
    <main className="booking-page">
      <h1>Book a Library Space</h1>
      <p>Complete the form to request a library space.</p>

      {message && <p role="status">{message}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="space">Select Space</label>
          <select
            id="space"
            name="space"
            value={formData.space}
            onChange={handleChange}
            required
          >
            <option value="">Choose a space</option>
            <option value="Study Room">Study Room</option>
            <option value="Meeting Room">Meeting Room</option>
            <option value="Computer Lab">Computer Lab</option>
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

        <button type="submit">Submit Booking</button>
      </form>
    </main>
  );
}

export default SpaceBookingPage;