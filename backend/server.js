import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import Event from "./models/Event.js";

dotenv.config();
await connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/events", eventRoutes);
app.use("/api", bookingRoutes);

// basic root
app.get("/", (req, res) => res.send("MERN Event Booking API"));

// Create HTTP server & socket.io for realtime seat updates
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // optional: client can join event rooms
  socket.on("joinEvent", (eventId) => {
    socket.join(eventId);
  });

  // when a booking is made via API, the API handler can emit updates.
  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// Middleware to emit seat updates after booking/cancel
// We'll patch booking endpoints to emit - but easier: emit on bookings route responses.
// To keep things simple, we create helper endpoint to fetch event and emit update:
app.post("/emit-event-update", async (req, res) => {
  const { eventId } = req.body;
  try {
    const event = await Event.findById(eventId);
    io.to(eventId).emit("eventUpdate", { eventId, totalSeats: event.totalSeats, bookedSeats: event.bookedSeats });
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Backend running on port ${PORT}`));
