const jwt = require("jsonwebtoken");
const User = require("../models/User");
const SuperUser = require("../models/SuperUser");

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token missing" });
    }

    const token = authHeader.split(" ")[1];
    let decoded;

    // 🔹 Try USER token first
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Handle both userId and id fields for compatibility
      const userId = decoded.userId || decoded.id;
      const user = await User.findById(userId);

      if (user) {
        req.user = {
          _id: user._id,
          role: "user",
        };
        return next(); // ✅ USER verified
      }
    } catch (err) {
      // Continue to admin check
    }

    // 🔹 Try ADMIN token (SuperUser)
    try {
      // Try with regular JWT_SECRET first, then JWT_SECRET_ADMIN
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch {
        decoded = jwt.verify(token, process.env.JWT_SECRET_ADMIN);
      }
      
      const adminId = decoded.id || decoded.userId;
      const admin = await SuperUser.findById(adminId);

      if (admin) {
        req.user = {
          _id: adminId,
          role: "admin",
        };
        return next(); // ✅ ADMIN verified
      }
    } catch (err) {
      // Token invalid
    }

    return res.status(401).json({ message: "Invalid token" });
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};

module.exports = auth;
