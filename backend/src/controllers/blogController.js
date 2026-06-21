import * as blogService from '../services/blogService.js';
import { validateCreateBlog, validateUpdateBlog } from '../validators/blogValidator.js';

export const getBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const category = req.query.category || '';
    const tag = req.query.tag || '';
    const author = req.query.author || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const order = parseInt(req.query.order) || -1;

    // Normal readers can only view Published blogs. Authors/Admins can query other states if needed.
    let status = 'Published';
    if (req.query.status && req.user && (req.user.role === 'Admin' || req.user.role === 'Author')) {
      status = req.query.status;
    }

    const result = await blogService.listBlogs({
      search,
      category,
      tag,
      author,
      status,
      page,
      limit,
      sortBy,
      order
    });

    return res.status(200).json({
      success: true,
      data: result.blogs,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getBlog = async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const blog = await blogService.getBlogBySlug(slug);
    return res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    res.status(404);
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const { error } = validateCreateBlog(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details.map(d => d.message).join(', ')
      });
    }

    const newBlog = await blogService.createBlog(req.body, req.user.id);
    return res.status(201).json({
      success: true,
      data: newBlog
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const { error } = validateUpdateBlog(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details.map(d => d.message).join(', ')
      });
    }

    const updatedBlog = await blogService.updateBlog(req.params.id, req.body, req.user.id, req.user.role);
    return res.status(200).json({
      success: true,
      data: updatedBlog
    });
  } catch (error) {
    res.status(400);
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await blogService.deleteBlog(req.params.id, req.user.id, req.user.role);
    return res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully'
    });
  } catch (error) {
    res.status(400);
    next(error);
  }
};

export const like = async (req, res, next) => {
  try {
    const result = await blogService.toggleLikeBlog(req.params.id, req.user.id);
    return res.status(200).json({
      success: true,
      action: result.action,
      likesCount: result.blog.likes.length
    });
  } catch (error) {
    next(error);
  }
};

export const bookmark = async (req, res, next) => {
  try {
    const result = await blogService.toggleBookmarkBlog(req.params.id, req.user.id);
    return res.status(200).json({
      success: true,
      action: result.action
    });
  } catch (error) {
    next(error);
  }
};

export const getRelated = async (req, res, next) => {
  try {
    const related = await blogService.getRelatedBlogs(req.params.id);
    return res.status(200).json({
      success: true,
      data: related
    });
  } catch (error) {
    next(error);
  }
};

export const follow = async (req, res, next) => {
  try {
    const result = await blogService.followAuthor(req.params.id, req.user.id);
    return res.status(200).json({
      success: true,
      action: result.action,
      followersCount: result.author.followers.length
    });
  } catch (error) {
    res.status(400);
    next(error);
  }
};
