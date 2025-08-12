const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  pickupAddress: { type: String, required: true },
  dropAddress: { type: String, required: true },
  moveDate: { type: Date, required: true },
  vehicleType: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  adminResponse: { type: String, default: null },  // admin reply here
  responseDate: { type: Date, default: null },     // date admin responded
});


const Quote = mongoose.model('Quote', quoteSchema);
module.exports = Quote;
