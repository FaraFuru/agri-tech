import mongoose from 'mongoose';

const replySchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Reply content is required'],
      trim: true,
    },
    isExpertVerified: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const forumPostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Discussion title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Crop Disease', 'Irrigation', 'Soil Health', 'Market Prices', 'Equipment', 'General'],
      default: 'General',
    },
    cropTag: {
      type: String,
      default: 'General',
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isResolved: {
      type: Boolean,
      default: false,
    },
    replies: [replySchema],
  },
  { timestamps: true }
);

const ForumPost = mongoose.model('ForumPost', forumPostSchema);
export default ForumPost;

