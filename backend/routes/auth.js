const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/Getuser", authMiddleware, authController.getAllUsers); // Public API
// router.get("/Getuser-protected", auth, authController.getAllUsers); // Protected API

module.exports = router;
