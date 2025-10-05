import React, { useEffect, useState } from "react";
import { getEvents, bookSeats, emitEventUpdate } from "../services/api";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

export default function Home() {
  const [events, setEvents] = useState([]);
  const [userId] = useState("user-123"); // demo ID
  const [selected, setSelected] = useState({ eventId: null, seats: 1 });
  const [message, setMessage] = useState("");

  // ✅ Improved event loader with better error handling
  const loadEvents = async () => {
    try {
      const res = await getEvents();
      if (res.status === 200) {
        setEvents(res.data);
        setMessage(""); // clear any previous error
      } else {
        setMessage("Unable to load events. Please try again later.");
      }
    } catch (err) {
      console.error("Error loading events:", err);
      if (err.response) {
        setMessage(`Error ${err.response.status}: ${err.response.data.message || "Failed to load events"}`);
      } else {
        setMessage("⚠️ Network or server connection error");
      }
    }
  };

  useEffect(() => {
    loadEvents();

    // Listen for real-time updates from other users
    socket.on("eventUpdate", (payload) => {
      setEvents((prev) =>
        prev.map((ev) =>
          ev._id === payload.eventId
            ? { ...ev, bookedSeats: payload.bookedSeats }
            : ev
        )
      );
    });

    return () => socket.off("eventUpdate");
  }, []);

  // ✅ Booking handler
  const handleBook = async (ev) => {
    if (!selected.seats || selected.seats <= 0)
      return setMessage("⚠️ Please enter a valid number of seats");

    try {
      const res = await bookSeats({
        userId,
        eventId: ev._id,
        seats: Number(selected.seats),
      });

      setMessage(
        `✅ Booked Successfully! Booking ID: ${res.data.booking.bookingId} — Remaining Seats: ${res.data.remainingSeats}`
      );

      // Notify other users about updated seats
      await emitEventUpdate(ev._id);

      // Reload events to refresh seat counts
      await loadEvents();
    } catch (err) {
      console.error("Booking error:", err);
      setMessage(err.response?.data?.message || "❌ Booking failed. Try again.");
    }
  };

  return (
    <div>
      <h3>Events</h3>

      {message && (
        <div style={{ margin: 8, color: message.startsWith("✅") ? "green" : "red" }}>
          {message}
        </div>
      )}

      <div>
        {events.length === 0 ? (
          <p>Loading events...</p>
        ) : (
          events.map((ev) => {
            const remaining = ev.totalSeats - (ev.bookedSeats || 0);
            return (
              <div
                key={ev._id}
                style={{
                  border: "1px solid #ccc",
                  padding: 8,
                  marginBottom: 8,
                  borderRadius: 8,
                }}
              >
                <h4>{ev.name}</h4>
                <p>
                  {new Date(ev.date).toLocaleString()} — {ev.location}
                </p>
                <p>{ev.description}</p>
                <div>
                  Seats Available: <strong>{remaining}</strong> / {ev.totalSeats}
                </div>
                <div style={{ marginTop: 6 }}>
                  <input
                    type="number"
                    min="1"
                    max={remaining}
                    value={
                      selected.eventId === ev._id ? selected.seats : 1
                    }
                    onChange={(e) =>
                      setSelected({
                        eventId: ev._id,
                        seats: e.target.value,
                      })
                    }
                    style={{ width: 60 }}
                  />
                  <button
                    onClick={() => handleBook(ev)}
                    style={{
                      marginLeft: 8,
                      backgroundColor: "#007bff",
                      color: "white",
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: 4,
                      cursor: "pointer",
                    }}
                  >
                    Book
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
