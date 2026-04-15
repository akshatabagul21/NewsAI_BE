const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  googleId:  { type: String, unique: true, sparse: true },
  email:     { type: String, unique: true, required: true },
  name:      String,
  avatar:    String,
  preferences: {
    topics: {
      type: [String],
      enum: ['tech', 'bollywood', 'sports', 'finance', 'politics'],
      default: []
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);