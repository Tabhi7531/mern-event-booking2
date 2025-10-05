import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import MyBookings from "./pages/MyBookings";

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: 16 }}>
        <h2>MERN Event Booking</h2>
        <nav style={{ marginBottom: 12 }}>
          <Link to="/">Home</Link> | {" "}
          <Link to="/bookings">My Bookings</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bookings" element={<MyBookings />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
