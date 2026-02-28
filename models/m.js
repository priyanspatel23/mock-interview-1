const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  image: { type: String },
  status: { type: Boolean, default: true },
  created_date: { type: String, default: () => new Date().toISOString() },
  updated_date: { type: String, default: () => new Date().toISOString() }
});

ContactSchema.pre('save', function (next) {
  this.updated_date = new Date().toISOString();
  if (!this.created_date) this.created_date = this.updated_date;
  next();
});

module.exports = mongoose.model('Contact', ContactSchema);
