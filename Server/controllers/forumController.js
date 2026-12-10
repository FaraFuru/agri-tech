import ForumPost from '../models/ForumPost.js';

export const getForumPosts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
    if (req.query.q) {
      filter.$or = [
        { title: { $regex: req.query.q, $options: 'i' } },
        { content: { $regex: req.query.q, $options: 'i' } },
        { cropTag: { $regex: req.query.q, $options: 'i' } },
      ];
    }

    const posts = await ForumPost.find(filter)
      .populate('author', 'name role region specialization')
      .populate('replies.author', 'name role specialization')
      .sort({ createdAt: -1 });
    return res.json({ posts });
  } catch (error) {
    return next(error);
  }
};

export const createForumPost = async (req, res, next) => {
  try {
    const { title, category, cropTag, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and discussion content are required' });
    }

    const post = await ForumPost.create({
      author: req.user._id,
      title: title.trim(),
      category: category || 'General',
      cropTag: cropTag || 'General',
      content: content.trim(),
    });

    const populated = await ForumPost.findById(post._id)
      .populate('author', 'name role region specialization')
      .populate('replies.author', 'name role specialization');
    return res.status(201).json({ post: populated });
  } catch (error) {
    return next(error);
  }
};

export const addForumReply = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Reply content is required' });
    }

    const post = await ForumPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Discussion thread not found' });
    }

    const isExpertVerified = req.user.role === 'expert' || req.user.role === 'admin';
    post.replies.push({
      author: req.user._id,
      content: content.trim(),
      isExpertVerified,
    });
    if (isExpertVerified) {
      post.isResolved = true;
    }

    await post.save();
    const populated = await ForumPost.findById(post._id)
      .populate('author', 'name role region specialization')
      .populate('replies.author', 'name role specialization');

    return res.status(201).json({ post: populated });
  } catch (error) {
    return next(error);
  }
};

export const toggleUpvote = async (req, res, next) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Discussion thread not found' });
    }

    const userId = req.user._id.toString();
    const idx = post.upvotes.findIndex((id) => id.toString() === userId);
    if (idx >= 0) {
      post.upvotes.splice(idx, 1);
    } else {
      post.upvotes.push(req.user._id);
    }
    await post.save();

    const populated = await ForumPost.findById(post._id)
      .populate('author', 'name role region specialization')
      .populate('replies.author', 'name role specialization');
    return res.json({ post: populated });
  } catch (error) {
    return next(error);
  }
};

