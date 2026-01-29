const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// CREATE - POST /api/contacts
router.post('/', contactController.createContact);

// GET ALL - GET /api/contacts
router.get('/', contactController.getAllContacts);

// GET BY ID - GET /api/contacts/:id
router.get('/:id', contactController.getContactById);

// UPDATE - PUT /api/contacts/:id
router.put('/:id', contactController.updateContact);

// DELETE - DELETE /api/contacts/:id
router.delete('/:id', contactController.deleteContact);

module.exports = router;