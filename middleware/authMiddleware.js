const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    // 1️⃣ Header se token nikaalo
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. Token missing",
      });
    }

    // 2️⃣ Bearer ke baad wala token
    const token = authHeader.split(" ")[1];

    // 3️⃣ Token verify with correct secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4️⃣ Get user from database
    const userId = decoded.userId || decoded.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // 5️⃣ User info request me attach
    req.user = {
      _id: user._id,
      email: user.email,
      name: user.name
    };

    next(); // ✅ allow request
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
      error: error.message
    });
  }
};

module.exports = authMiddleware;
