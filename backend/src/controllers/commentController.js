import * as commentService from '../services/commentService.js';
import { validateComment } from '../validators/commentValidator.js';

export const add = async (req, res, next) => {
  try {
    const { error } = validateComment(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details.map(d => d.message).join(', ')
      });
    }

    const comment = await commentService.addComment(req.body, req.user.id);
    return res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    next(error);
  }
};

export const getBlogComments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const blogId = req.params.blogId;

    const result = await commentService.getComments(blogId, page, limit);
    return res.status(200).json({
      success: true,
      data: result.comments,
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

export const remove = async (req, res, next) => {
  try {
    await commentService.deleteComment(req.params.id, req.user.id, req.user.role);
    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    res.status(400);
    next(error);
  }
};
