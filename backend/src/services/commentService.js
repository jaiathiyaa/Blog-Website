import * as commentRepository from '../repositories/commentRepository.js';
import * as blogRepository from '../repositories/blogRepository.js';
import * as notificationRepository from '../repositories/notificationRepository.js';
import { deleteCache } from '../config/redis.js';

export const addComment = async (commentData, userId) => {
  const blog = await blogRepository.findById(commentData.blogId);
  if (!blog) {
    throw new Error('Blog not found');
  }

  const comment = await commentRepository.create({
    blogId: commentData.blogId,
    userId,
    content: commentData.content
  });

  // Invalidate caches
  await deleteCache(`blog:${blog.slug}`);
  await deleteCache('home:blogs');
  await deleteCache('trending:blogs');

  // Trigger Notification to author (if author is not the commenter)
  if (blog.author._id.toString() !== userId.toString()) {
    await notificationRepository.create({
      recipient: blog.author._id,
      sender: userId,
      type: 'comment',
      blog: blog._id,
      comment: comment._id
    });
  }

  return comment;
};

export const getComments = async (blogId, page, limit) => {
  return await commentRepository.findByBlogId(blogId, page, limit);
};

export const deleteComment = async (id, userId, userRole) => {
  const comment = await commentRepository.findById(id);
  if (!comment) {
    throw new Error('Comment not found');
  }

  const blog = await blogRepository.findById(comment.blogId);
  if (!blog) {
    throw new Error('Blog not found');
  }

  // Permission: comment creator, blog author, or Admin
  const isCreator = comment.userId.toString() === userId.toString();
  const isBlogAuthor = blog.author._id.toString() === userId.toString();
  const isAdmin = userRole === 'Admin';

  if (!isCreator && !isBlogAuthor && !isAdmin) {
    throw new Error('Unauthorized to delete this comment');
  }

  await commentRepository.remove(id);

  // Invalidate caches
  await deleteCache(`blog:${blog.slug}`);
  await deleteCache('home:blogs');
  await deleteCache('trending:blogs');

  return true;
};
