const jwt = require("jsonwebtoken");
const User = require("../models/User");

const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const sanitizeUser = (user) => {
  const data = user.toJSON ? user.toJSON() : user;
  return {
    _id: data._id,
    name: data.name,
    email: data.email,
    role: data.role,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};

exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (!["student", "business"].includes(role)) {
      return res.status(400).json({ success: false, message: "Role must be student or business" });
    }

    if (password.trim().length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, message: "Please provide a valid email address" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: password.trim(),
      role,
    });

    const token = createToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: { ...sanitizeUser(user), token },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }
    return res.status(500).json({ success: false, message: "Unable to register user" });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.comparePassword(password.trim()))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = createToken(user);

    return res.json({
      success: true,
      message: "Login successful",
      data: { ...sanitizeUser(user), token },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to login" });
  }
};

exports.getMe = async (req, res) => {
  return res.json({
    success: true,
    message: "Current user fetched",
    data: sanitizeUser(req.user),
  });
};
