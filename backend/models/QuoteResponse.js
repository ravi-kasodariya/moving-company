const mongoose = require('mongoose');

const quoteResponseSchema = new mongoose.Schema({
  quote: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Quote',
  },
  responseText: {
    type: String,
    required: true,
  },
  respondedAt: {
    type: Date,
    default: Date.now,
  },
});

const QuoteResponse = mongoose.model('QuoteResponse', quoteResponseSchema);
module.exports = QuoteResponse;
