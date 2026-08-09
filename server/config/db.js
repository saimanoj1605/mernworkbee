const dns = require("dns");
const mongoose = require("mongoose");

// Some Windows DNS setups refuse SRV lookups used by mongodb+srv://
try {
  dns.setServers(["8.8.8.8", "1.1.1.1", ...dns.getServers()]);
} catch {
  // ignore if DNS servers cannot be overridden
}

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not defined in environment variables");
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 20000,
    });
    console.log(`✅ MongoDB Atlas connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    if (error.message.includes("whitelist") || error.message.includes("IP")) {
      console.error(
        "💡 Open MongoDB Atlas → Network Access → Add IP Address (or 0.0.0.0/0 for development)."
      );
    }
    throw error;
  }
};

module.exports = connectDB;
