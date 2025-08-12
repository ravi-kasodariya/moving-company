const express = require('express');
const router = express.Router();
const Quote = require('../models/Quote');
const { protect } = require('../middleware/authMiddleware');

// -------------------------
// CUSTOMER: Create new quote request
// -------------------------
router.post('/', protect, async (req, res) => {
  try {
    const { pickupAddress, dropAddress, moveDate, vehicleType } = req.body;

    if (!pickupAddress || !dropAddress || !moveDate || !vehicleType) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const quote = new Quote({
      user: req.user._id,
      pickupAddress,
      dropAddress,
      moveDate,
      vehicleType,
    });

    const savedQuote = await quote.save();
    res.status(201).json(savedQuote);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// -------------------------
// CUSTOMER: Get all their quotes + admin replies
// -------------------------
router.get('/', protect, async (req, res) => {
  try {
    const quotes = await Quote.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json(quotes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// -------------------------
// ADMIN: Get all quotes from all users
// -------------------------
router.get('/admin/all', protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized as admin' });
    }

    const quotes = await Quote.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(quotes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// -------------------------
// ADMIN: Respond to a quote
// -------------------------
router.post('/admin/respond/:quoteId', protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied, admin only' });
    }

    const { quoteId } = req.params;
    const { responseText } = req.body;

    if (!responseText) {
      return res.status(400).json({ message: 'Response text is required' });
    }

    const quote = await Quote.findById(quoteId);
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    quote.adminResponse = responseText;
    quote.responseDate = new Date();

    await quote.save();

    res.json({
      message: 'Response saved successfully',
      quote
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
