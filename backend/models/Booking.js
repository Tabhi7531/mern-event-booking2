import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  seatsBooked: { type: Number, required: true },
  bookingTime: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);
