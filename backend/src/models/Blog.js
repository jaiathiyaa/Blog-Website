import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    index: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },
  content: {
    type: String,
    required: [true, 'Please add content']
  },
  coverImage: {
    type: String,
    default: ''
  },
  tags: {
    type: [String],
    default: [],
    index: true
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    trim: true,
    index: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  readingTime: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  bookmarks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['Draft', 'Published'],
    default: 'Draft',
    index: true
  },
  isDeleted: {
    type: Boolean,
    default: false,
    index: true
  }
}, {
  timestamps: true
});

// Compound Index: { category: 1, createdAt: -1 }
blogSchema.index({ category: 1, createdAt: -1 });

// Text Index for search (title, content, tags)
blogSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Add index on createdAt
blogSchema.index({ createdAt: -1 });

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
