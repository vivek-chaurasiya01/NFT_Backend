const Contact = require('../models/Contact');

// CREATE - New contact banao
exports.createContact = async (req, res) => {
  try {
    const { name, email, phone, description } = req.body;
    
    const contact = new Contact({ name, email, phone, description });
    await contact.save();
    
    res.status(201).json({ success: true, data: contact });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET ALL - Saare contacts get karo
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, data: contacts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET BY ID - Specific contact get karo
exports.getContactById = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    res.json({ success: true, data: contact });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE - Contact update karo
exports.updateContact = async (req, res) => {
  try {
    const { name, email, phone, description } = req.body;
    
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, description },
      { new: true }
    );
    
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    res.json({ success: true, data: contact });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE - Contact delete karo
exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    res.json({ success: true, message: 'Contact deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};