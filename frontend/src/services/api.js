import axios from "axios";
const API_BASE = "http://localhost:5000";

export const getEvents = () => axios.get(`${API_BASE}/api/events`);
export const bookSeats = (payload) => axios.post(`${API_BASE}/api/book`, payload);
export const getUserBookings = (userId) => axios.get(`${API_BASE}/api/user/${userId}`);
export const cancelBooking = (bookingId) => axios.delete(`${API_BASE}/api/cancel/${bookingId}`);
export const emitEventUpdate = (eventId) => axios.post(`${API_BASE}/emit-event-update`, { eventId });
