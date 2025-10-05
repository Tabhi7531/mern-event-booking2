import React, { useEffect, useState } from "react";
import { getUserBookings, cancelBooking, emitEventUpdate } from "../services/api";

export default function MyBookings() {
  const [userId] = useState("user-123"); // demo
  const [bookings, setBookings] = useState([]);

  const load = async () => {
    try {
      const res = await getUserBookings(userId);
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (booking) => {
    try {
      await cancelBooking(booking.bookingId);
      await emitEventUpdate(booking.eventId._id || booking.eventId); // notify others
      load();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h3>My Bookings</h3>
      {bookings.length === 0 && <div>No bookings yet</div>}
      <ul>
        {bookings.map(b => (
          <li key={b.bookingId} style={{ marginBottom: 8 }}>
            <strong>{b.bookingId}</strong> — Event: {b.eventId?.name} — Seats: {b.seatsBooked} — {new Date(b.bookingTime).toLocaleString()}
            <button onClick={() => handleCancel(b)} style={{ marginLeft: 8 }}>Cancel</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
