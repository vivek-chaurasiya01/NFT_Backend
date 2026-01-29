const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const nftController = require("../controllers/nftController");

// Public endpoints (no auth required)
router.post("/initialize", nftController.initializeNFTSystem);
router.get("/status", nftController.getNFTStatus);
router.get("/marketplace", nftController.getMarketplace);

// Protected endpoints (auth required)
router.post("/buy-prelaunch", auth, nftController.buyPreLaunchNFT);
router.post("/buy-trading", auth, nftController.buyTradingNFT);
router.post("/stake", auth, nftController.stakeNFT);
router.post("/burn", auth, nftController.burnNFT);
router.post("/launch-blockchain", nftController.launchBlockchainPhase);
router.post("/buy", auth, nftController.buyNFT);
router.post("/sell/:nftId", auth, nftController.sellNFT);
router.get("/my-nfts", auth, nftController.getMyNFTs);

module.exports = router;
