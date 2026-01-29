const express = require("express");
const {
  register,
  login,
  getCompanyTransactions,
  getCompanyBalance,
  getAllTransactions,
  getTransactionStats,
  getAdminBalance,
  getMlmDistributionSummary,
  getDetailedCompanyTransactions,
  getCompleteMLMTree,
  getMLMPath,
} = require("../controllers/UserSuper");
const auth = require("../middleware/auth");

const SuperRouter = express.Router();

SuperRouter.post("/register", register);
SuperRouter.post("/login", login);
SuperRouter.get("/company-transactions", getCompanyTransactions);
SuperRouter.get("/company-balance", auth, getCompanyBalance);
SuperRouter.get("/all-transactions", auth, getAllTransactions);
SuperRouter.get("/transaction-stats", auth, getTransactionStats);
SuperRouter.get("/admin-balance", auth, getAdminBalance);
SuperRouter.get("/mlm-summary", getMlmDistributionSummary);
SuperRouter.get(
  "/detailed-transactions",
  auth,
  getDetailedCompanyTransactions,
);
SuperRouter.get("/complete-mlm-tree", getCompleteMLMTree);
SuperRouter.get("/mlm-path/:userId", getMLMPath);

module.exports = SuperRouter;
