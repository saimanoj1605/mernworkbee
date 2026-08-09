/**
 * Development seed script — DO NOT run in production.
 * Usage: node scripts/seed.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const BusinessProfile = require("../models/BusinessProfile");
const Gig = require("../models/Gig");
const Application = require("../models/Application");

const seed = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI required");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Seeding demo data...");

  await Application.deleteMany({});
  await Gig.deleteMany({});
  await StudentProfile.deleteMany({});
  await BusinessProfile.deleteMany({});
  await User.deleteMany({ email: { $in: ["student@workbee.dev", "business@workbee.dev"] } });

  const student = await User.create({
    name: "Aisha Student",
    email: "student@workbee.dev",
    password: "password123",
    role: "student",
  });

  const business = await User.create({
    name: "Ravi Owner",
    email: "business@workbee.dev",
    password: "password123",
    role: "business",
  });

  await StudentProfile.create({
    user: student._id,
    name: "Aisha Student",
    phone: "9876543210",
    city: "Hyderabad",
    college: "Osmania University",
    education: "B.Tech CSE",
    skills: ["Communication", "Event Management", "MS Office"],
    availability: ["Morning", "Afternoon"],
  });

  await BusinessProfile.create({
    user: business._id,
    businessName: "Hive Events",
    businessType: "Events",
    description: "Local event management company for campus and community events.",
    phone: "9123456780",
    address: "Banjara Hills",
    city: "Hyderabad",
  });

  const future = new Date();
  future.setDate(future.getDate() + 14);

  await Gig.create([
    {
      business: business._id,
      title: "Event Helper",
      description: "Help with event setup and guest coordination.",
      location: "Hyderabad",
      city: "Hyderabad",
      salary: 800,
      date: future,
      requiredSkills: ["Communication"],
      availability: ["Morning"],
      status: "open",
    },
    {
      business: business._id,
      title: "Cafe Weekend Staff",
      description: "Assist with weekend cafe rush — orders and cleanup.",
      location: "Jubilee Hills",
      city: "Hyderabad",
      salary: 600,
      date: future,
      requiredSkills: ["Customer Service"],
      availability: ["Afternoon", "Evening"],
      status: "open",
    },
    {
      business: business._id,
      title: "Social Media Assistant",
      description: "Create simple posts and capture event photos.",
      location: "Gachibowli",
      city: "Hyderabad",
      salary: 1000,
      date: future,
      requiredSkills: ["Content Writing", "Photography"],
      availability: ["Evening"],
      status: "open",
    },
  ]);

  console.log("Seed complete.");
  console.log("Demo student: student@workbee.dev / password123");
  console.log("Demo business: business@workbee.dev / password123");
  await mongoose.disconnect();
};

seed().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
