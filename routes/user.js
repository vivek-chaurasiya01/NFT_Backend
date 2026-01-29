const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const userController = require('../controllers/userController');

router.get('/profile', auth, userController.getProfile);
router.get('/mlm-tree', auth, userController.getMlmTree);
router.get('/mlm-earnings', auth, userController.getMlmEarnings);
router.get('/team', auth, userController.getTeam);
router.get('/transactions', auth, userController.getTransactions);
router.get('/dashboard', auth, userController.getDashboard);

module.exports = router;