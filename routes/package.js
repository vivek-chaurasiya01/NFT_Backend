const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const packageController = require('../controllers/packageController');

router.get('/plans', auth, packageController.getPlans);
router.post('/upgrade', auth, packageController.upgradePlan);
router.get('/current', auth, packageController.getCurrentPackage);

module.exports = router;