import express from 'express';
import {
  addForumReply,
  createForumPost,
  getForumPosts,
  toggleUpvote,
} from '../controllers/forumController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getForumPosts);
router.post('/', protect, createForumPost);
router.post('/:id/replies', protect, addForumReply);
router.patch('/:id/upvote', protect, toggleUpvote);

export default router;

