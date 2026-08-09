const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = "Something went wrong";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    if (field === "email") {
      message = "An account with this email already exists.";
    } else if (field === "gig" || (err.keyPattern && err.keyPattern.gig && err.keyPattern.student)) {
      message = "You have already applied to this gig.";
    } else {
      message = "A record with this value already exists.";
    }
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format.";
  } else if (err.message && statusCode < 500) {
    message = err.message;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { notFound, errorHandler };
