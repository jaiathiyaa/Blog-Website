import Blog from '../models/Blog.js';

export const findById = async (id) => {
  return await Blog.findById(id).populate('author', 'name email role').exec();
};

export const findBySlug = async (slug) => {
  return await Blog.findOne({ slug, isDeleted: false })
    .populate('author', 'name email role')
    .lean()
    .exec();
};

export const create = async (blogData) => {
  return await Blog.create(blogData);
};

export const update = async (id, blogData) => {
  return await Blog.findByIdAndUpdate(id, blogData, { new: true, runValidators: true });
};

export const softDelete = async (id) => {
  return await Blog.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
};

export const incrementViews = async (id) => {
  return await Blog.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true });
};

export const list = async ({
  search = '',
  category = '',
  tag = '',
  author = '',
  status = 'Published',
  page = 1,
  limit = 10,
  sortBy = 'createdAt', // 'createdAt', 'views', 'likes'
  order = -1
}) => {
  const query = { isDeleted: false };

  if (status) {
    query.status = status;
  }

  if (category) {
    query.category = category;
  }

  if (tag) {
    query.tags = tag;
  }

  if (author) {
    query.author = author;
  }

  if (search) {
    // Perform text search using index
    query.$text = { $search: search };
  }

  const sort = {};
  if (search && sortBy === 'createdAt') {
    // If searching, sort by text score by default unless another sort option is requested
    sort.score = { $meta: 'textScore' };
  } else if (sortBy === 'likes') {
    sort.likes = order;
  } else {
    sort[sortBy] = order;
  }

  const skip = (page - 1) * limit;

  // Use projection to exclude content (which can be very large) in lists
  const projection = {
    title: 1,
    slug: 1,
    coverImage: 1,
    tags: 1,
    category: 1,
    author: 1,
    readingTime: 1,
    views: 1,
    likes: 1,
    status: 1,
    createdAt: 1,
    updatedAt: 1
  };

  if (search) {
    projection.score = { $meta: 'textScore' };
  }

  const blogs = await Blog.find(query, projection)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .populate('author', 'name email role')
    .lean()
    .exec();

  const total = await Blog.countDocuments(query);

  return { blogs, total };
};
