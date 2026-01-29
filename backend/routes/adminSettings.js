const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminSettingsController');
const authMiddleware = require('../middleware/authMiddleware');

// SYSTEM SETTINGS ROUTES
router.get('/settings', authMiddleware, adminController.getSystemSettings);
router.put('/settings', authMiddleware, adminController.updateSystemSettings);

// USER MANAGEMENT ROUTES
router.get('/users', authMiddleware, adminController.getAllUsers);
router.put('/users/:userId/status', authMiddleware, adminController.toggleUserStatus);
router.put('/users/:userId/balance', authMiddleware, adminController.adjustUserBalance);
router.post('/users/bulk-action', authMiddleware, adminController.bulkUserAction);

// NFT MANAGEMENT ROUTES
router.get('/nft/stats', authMiddleware, adminController.getNFTStats);
router.post('/nft/create-batch', authMiddleware, adminController.createNFTBatch);

// WITHDRAWAL MANAGEMENT ROUTES
router.get('/withdrawals/pending', authMiddleware, adminController.getPendingWithdrawals);
router.put('/withdrawals/:transactionId/process', authMiddleware, adminController.processWithdrawal);

// SYSTEM STATISTICS
router.get('/stats', authMiddleware, adminController.getSystemStats);

module.exports = router;