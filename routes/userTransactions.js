const express = require("express");
const userTransaction = express.Router();
const userTransactionController = require("../controllers/userTransactionController");
const auth = require('../middleware/auth');

// Get All User Registration Transactions
userTransaction.get(
  "/registrations",
  auth,
  userTransactionController.getUserRegistrationTransactions,
);

// Get Single User Registration Transaction
userTransaction.get(
  "/registrations/:userId",
  auth,
  userTransactionController.getSingleUserRegistrationTransaction,
);

module.exports = userTransaction;
