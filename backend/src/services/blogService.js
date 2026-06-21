import slugify from 'slugify';
import * as blogRepository from '../repositories/blogRepository.js';
import * as userRepository from '../repositories/userRepository.js';
import * as notificationRepository from '../repositories/notificationRepository.js';
import { getCache, setCache, deleteCache, deleteCachePattern } from '../config/redis.js';
import { calculateReadingTime } from '../utils/readingTime.js';

// Cache invalidation helpers
const invalidateListCaches = async () => {
  await deleteCache('home:blogs');
  await deleteCache('trending:blogs');
};

export const createBlog = async (blogData, authorId) => {
  const slug = slugify(blogData.title, { lower: true, strict: true }) + '-' + Date.now().toString().slice(-4);
  const readingTime = calculateReadingTime(blogData.content);

  const newBlog = await blogRepository.create({
    ...blogData,
    slug,
    author: authorId,
    readingTime
  });

  await invalidateListCaches();

  // If published, trigger notifications for followers
  if (newBlog.status === 'Published') {
    const authorUser = await userRepository.findById(authorId);
    if (authorUser && authorUser.followers.length > 0) {
      const notificationPromises = authorUser.followers.map(followerId =>
        notificationRepository.create({
          recipient: followerId,
          sender: authorId,
          type: 'publish',
          blog: newBlog._id
        })
      );
      await Promise.all(notificationPromises);
    }
  }

  return newBlog;
};

export const updateBlog = async (id, blogData, userId, userRole) => {
  const blog = await blogRepository.findById(id);
  if (!blog) {
    throw new Error('Blog not found');
  }

  // Auth/Admin permission check
  if (blog.author._id.toString() !== userId.toString() && userRole !== 'Admin') {
    throw new Error('Unauthorized to edit this blog');
  }

  const updates = { ...blogData };
  if (blogData.title) {
    updates.slug = slugify(blogData.title, { lower: true, strict: true }) + '-' + Date.now().toString().slice(-4);
  }
  if (blogData.content) {
    updates.readingTime = calculateReadingTime(blogData.content);
  }

  const updatedBlog = await blogRepository.update(id, updates);

  // Invalidate cache for the specific slug and lists
  await deleteCache(`blog:${blog.slug}`);
  if (updates.slug) {
    await deleteCache(`blog:${updates.slug}`);
  }
  await invalidateListCaches();

  // Send notifications if newly published
  if (blog.status === 'Draft' && updatedBlog.status === 'Published') {
    const authorUser = await userRepository.findById(blog.author._id);
    if (authorUser && authorUser.followers.length > 0) {
      const notificationPromises = authorUser.followers.map(followerId =>
        notificationRepository.create({
          recipient: followerId,
          sender: blog.author._id,
          type: 'publish',
          blog: updatedBlog._id
        })
      );
      await Promise.all(notificationPromises);
    }
  }

  return updatedBlog;
};

export const deleteBlog = async (id, userId, userRole) => {
  const blog = await blogRepository.findById(id);
  if (!blog) {
    throw new Error('Blog not found');
  }

  if (blog.author._id.toString() !== userId.toString() && userRole !== 'Admin') {
    throw new Error('Unauthorized to delete this blog');
  }

  const deletedBlog = await blogRepository.softDelete(id);

  // Invalidate specific cache and lists
  await deleteCache(`blog:${blog.slug}`);
  await invalidateListCaches();

  return deletedBlog;
};

export const getBlogBySlug = async (slug) => {
  const cacheKey = `blog:${slug}`;
  const cachedBlog = await getCache(cacheKey);

  if (cachedBlog) {
    // Increment views in background
    blogRepository.incrementViews(cachedBlog._id).catch(err => console.error(err));
    return cachedBlog;
  }

  const blog = await blogRepository.findBySlug(slug);
  if (!blog) {
    throw new Error('Blog not found');
  }

  // Set Cache: TTL 900 seconds (15 minutes)
  await setCache(cacheKey, blog, 900);

  // Increment views
  await blogRepository.incrementViews(blog._id);

  return blog;
};

export const listBlogs = async (params) => {
  const {
    search = '',
    category = '',
    tag = '',
    author = '',
    status = 'Published',
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = -1
  } = params;

  // Cache conditions
  const isDefaultHomeQuery =
    !search && !category && !tag && !author && status === 'Published' && page === 1 && limit === 10 && sortBy === 'createdAt' && order === -1;

  const isDefaultTrendingQuery =
    !search && !category && !tag && !author && status === 'Published' && page === 1 && limit === 10 && sortBy === 'views' && order === -1;

  if (isDefaultHomeQuery) {
    const cached = await getCache('home:blogs');
    if (cached) return cached;
  }

  if (isDefaultTrendingQuery) {
    const cached = await getCache('trending:blogs');
    if (cached) return cached;
  }

  const result = await blogRepository.list(params);

  // Set Cache based on query type
  if (isDefaultHomeQuery) {
    await setCache('home:blogs', result, 300); // 300 seconds TTL
  } else if (isDefaultTrendingQuery) {
    await setCache('trending:blogs', result, 1800); // 1800 seconds TTL
  }

  return result;
};

export const toggleLikeBlog = async (blogId, userId) => {
  const blog = await blogRepository.findById(blogId);
  if (!blog) {
    throw new Error('Blog not found');
  }

  const likedIndex = blog.likes.indexOf(userId);
  let action = '';

  if (likedIndex > -1) {
    blog.likes.splice(likedIndex, 1);
    action = 'unliked';
  } else {
    blog.likes.push(userId);
    action = 'liked';

    // Trigger Notification for like (only if liker is not author)
    if (blog.author._id.toString() !== userId.toString()) {
      await notificationRepository.create({
        recipient: blog.author._id,
        sender: userId,
        type: 'like',
        blog: blog._id
      });
    }
  }

  await blog.save();
  await deleteCache(`blog:${blog.slug}`);
  await invalidateListCaches();

  return { blog, action };
};

export const toggleBookmarkBlog = async (blogId, userId) => {
  const blog = await blogRepository.findById(blogId);
  if (!blog) {
    throw new Error('Blog not found');
  }

  const user = await userRepository.findById(userId);
  const bookmarkIndex = user.bookmarks.indexOf(blogId);
  let action = '';

  if (bookmarkIndex > -1) {
    user.bookmarks.splice(bookmarkIndex, 1);
    const blogIndex = blog.bookmarks.indexOf(userId);
    if (blogIndex > -1) blog.bookmarks.splice(blogIndex, 1);
    action = 'unbookmarked';
  } else {
    user.bookmarks.push(blogId);
    blog.bookmarks.push(userId);
    action = 'bookmarked';
  }

  await user.save();
  await blog.save();

  await deleteCache(`blog:${blog.slug}`);
  await invalidateListCaches();

  return { user, action };
};

export const getRelatedBlogs = async (blogId) => {
  const blog = await blogRepository.findById(blogId);
  if (!blog) {
    throw new Error('Blog not found');
  }

  // Get other blogs of same category, sort by views, limit 3
  const related = await blogRepository.list({
    category: blog.category,
    limit: 3,
    status: 'Published'
  });

  return related.blogs.filter(b => b._id.toString() !== blogId.toString());
};

export const followAuthor = async (authorId, userId) => {
  if (authorId.toString() === userId.toString()) {
    throw new Error('You cannot follow yourself');
  }

  const author = await userRepository.findById(authorId);
  const user = await userRepository.findById(userId);

  if (!author || author.role === 'Reader') {
    throw new Error('Target user is not an author');
  }

  const followerIndex = author.followers.indexOf(userId);
  let action = '';

  if (followerIndex > -1) {
    author.followers.splice(followerIndex, 1);
    user.following = user.following.filter(id => id.toString() !== authorId.toString());
    action = 'unfollowed';
  } else {
    author.followers.push(userId);
    user.following.push(authorId);
    action = 'followed';
  }

  await author.save();
  await user.save();

  return { action, author };
};
