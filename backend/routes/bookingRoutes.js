import express from "express";
import { bookSeats, cancelBooking, getUserBookings } from "../controllers/bookingController.js";
const router = express.Router();

router.post("/book", bookSeats);
router.delete("/cancel/:bookingId", cancelBooking);
router.get("/user/:userId", getUserBookings);

export default router;
