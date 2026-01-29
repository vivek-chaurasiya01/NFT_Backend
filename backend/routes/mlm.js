const express = require('express');
const {
  getAllUsersHierarchy,
  getUserCompleteTree,
  getRootUsers,
  getUserStats
} = require('../controllers/mlmController');
const auth = require('../middleware/auth');

const router = express.Router();

// GET ALL USERS WITH PARENT-CHILD RELATIONSHIPS
router.get('/hierarchy', getAllUsersHierarchy);

// GET SPECIFIC USER'S COMPLETE TREE
router.get('/user-tree/:userId', getUserCompleteTree);

// GET USER STATS ONLY (PARENT & CHILD COUNT)
router.get('/user-stats/:userId', getUserStats);

// GET ROOT USERS ONLY
router.get('/root-users', getRootUsers);

module.exports = router;