const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: String,
  content:     String,
  url:         { type: String, unique: true },   // prevent duplicates
  urlToImage:  String,
  source:      { name: String },
  topic: {
    type: String,
    enum: ['tech', 'bollywood', 'sports', 'finance', 'politics'],
    required: true,
    index: true
  },
  publishedAt: { type: Date, index: true },
  shareCount:  { type: Number, default: 0 }
}, { timestamps: true });

// Compound index: fast topic + date queries
articleSchema.index({ topic: 1, publishedAt: -1 });
// Full-text search index
articleSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Article', articleSchema);