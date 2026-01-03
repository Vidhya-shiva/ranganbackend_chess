import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
      maxlength: [200, 'Title cannot be more than 200 characters']
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      enum: ['strategy', 'technique', 'latestnews', 'tactics', 'training'],
      default: 'strategy',
    },
    author: {
      type: String,
      required: [true, 'Please add an author'],
      default: 'Admin',
    },
    date: {
      type: String,
      required: true,
    },
    readTime: {
      type: String,
      default: '5 min',
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    excerpt: {
      type: String,
      required: [true, 'Please add an excerpt'],
      trim: true,
      maxlength: [300, 'Excerpt cannot be more than 300 characters']
    },
    content: {
      type: String,
      required: [true, 'Please add content'],
    },
    image: {
      type: String,
      default: '',
    },
    video: {
      type: String,
      default: '',
    },
    views: {  // Optional: Track post views
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Add index for faster queries
blogSchema.index({ category: 1, status: 1 });
blogSchema.index({ createdAt: -1 });

const Blog = mongoose.model('Blog', blogSchema);

export default Blog;