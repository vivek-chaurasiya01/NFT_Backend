const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const walletController = require('../controllers/walletController');

router.post('/activate', auth, walletController.activateWallet);
router.post('/withdraw', auth, walletController.withdraw);
router.get('/balance', auth, walletController.getBalance);

module.exports = router;