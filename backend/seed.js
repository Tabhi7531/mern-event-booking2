import dotenv from "dotenv";
dotenv.config();
import connectDB from "./config/db.js";
import Event from "./models/Event.js";

const seed = async () => {
  await connectDB();
  await Event.deleteMany({});
  const sample = [
    { name: "Music Concert", date: new Date(Date.now() + 7*24*3600*1000), totalSeats: 100, location: "Navsari Auditorium", description: "Live music." },
    { name: "Tech Talk", date: new Date(Date.now() + 3*24*3600*1000), totalSeats: 50, location: "College Hall", description: "AI & ML" },
    { name: "Comedy Night", date: new Date(Date.now() + 14*24*3600*1000), totalSeats: 70, location: "Theatre", description: "Stand-up show" }
  ];
  await Event.insertMany(sample);
  console.log("Seeded sample events");
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
