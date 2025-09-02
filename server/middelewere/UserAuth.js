const jwt = require("jsonwebtoken");

const userAuth = async (req, res, next) => {
  try {
    // Access token from cookies
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, please log in again.",
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid token, please log in again.",
      });
    }

    // Attach user ID properly
    req.user = { id: decoded.id };

    // Continue to next
    next();
  } catch (error) {
    console.error("Authentication Error:", error.message);
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired, please log in again.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

module.exports = userAuth;
