import Comment from '../models/Comment.js';

export const findById = async (id) => {
  return await Comment.findById(id).exec();
};

export const create = async (commentData) => {
  const comment = await Comment.create(commentData);
  return await comment.populate('userId', 'name email role');
};

export const findByBlogId = async (blogId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const comments = await Comment.find({ blogId, isDeleted: false })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('userId', 'name email role')
    .lean()
    .exec();

  const total = await Comment.countDocuments({ blogId, isDeleted: false });
  return { comments, total };
};

export const remove = async (id) => {
  return await Comment.findByIdAndDelete(id);
};
