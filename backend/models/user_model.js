const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  UserName: {
    type: String,
    required: true,
    trim: true,
    unique: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
