const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const nftController = require("../controllers/nftController");

// System Management (GTN Rules)
// router.post("/initialize", auth, nftController.initializeNFTSystem);
router.post("/initialize", nftController.initializeNFTSystem);
// router.get("/status", auth, nftController.getNFTStatus);
router.get("/status", nftController.getNFTStatus);

// Phase 1: Pre-Launch (GTN Rules)
router.post("/buy-prelaunch", auth, nftController.buyPreLaunchNFT);

// Phase 2: Trading (GTN Rules)
router.get("/marketplace", auth, nftController.getMarketplace);
router.post("/buy-trading", auth, nftController.buyTradingNFT);
router.post("/stake", auth, nftController.stakeNFT);

// Phase 3: Blockchain (GTN Rules)
router.post("/burn", auth, nftController.burnNFT);
router.post("/launch-blockchain", auth, nftController.launchBlockchainPhase);

// Original NFT Functions
router.post("/buy", auth, nftController.buyNFT);
router.post("/sell/:nftId", auth, nftController.sellNFT);
router.get("/my-nfts", auth, nftController.getMyNFTs);

module.exports = router;
