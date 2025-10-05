import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import { v4 as uuidv4 } from "uuid";

/**
 * POST /api/book
 * Book seats for an event
 */
export const bookSeats = async (req, res) => {
  try {
    const { userId, eventId, seats } = req.body;

    if (!userId || !eventId || !seats || seats <= 0) {
      return res.status(400).json({ message: "Invalid booking data" });
    }

    // ✅ Find event first
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // ✅ Calculate available seats
    const availableSeats = event.totalSeats - event.bookedSeats;
    if (availableSeats < seats) {
      return res
        .status(400)
        .json({ message: `Not enough seats available. Only ${availableSeats} left.` });
    }

    // ✅ Generate unique booking ID
    const bookingId = "BKG-" + uuidv4().split("-")[0].toUpperCase();

    // ✅ Create booking record
    const booking = new Booking({
      bookingId,
      userId,
      eventId,
      seatsBooked: seats,
    });

    await booking.save();

    // ✅ Update booked seats in the event
    event.bookedSeats += seats;
    await event.save();

    // ✅ Send back confirmation
    return res.status(201).json({
      message: "Booking successful",
      booking: {
        bookingId: booking.bookingId,
        userId: booking.userId,
        eventId: booking.eventId,
        seatsBooked: booking.seatsBooked,
        bookingTime: booking.bookingTime,
      },
      remainingSeats: event.totalSeats - event.bookedSeats,
    });
  } catch (err) {
    console.error("Booking error:", err);
    res.status(500).json({ message: err.message || "Server error during booking" });
  }
};

/**
 * DELETE /api/cancel/:bookingId
 * Cancel a booking and release seats
 */
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    // Find the booking
    const booking = await Booking.findOneAndDelete({ bookingId });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Find event and release seats
    const event = await Event.findById(booking.eventId);
    if (event) {
      event.bookedSeats = Math.max(0, event.bookedSeats - booking.seatsBooked);
      await event.save();
    }

    return res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    console.error("Cancel booking error:", err);
    res.status(500).json({ message: err.message || "Server error during cancellation" });
  }
};

/**
 * GET /api/bookings/:userId
 * Get all bookings for a specific user
 */
export const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;
    const bookings = await Booking.find({ userId }).populate("eventId", "name date location");
    res.json(bookings);
  } catch (err) {
    console.error("Get bookings error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};
