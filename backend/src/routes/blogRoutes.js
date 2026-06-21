import express from 'express';
import {
  getBlogs,
  getBlog,
  create,
  update,
  remove,
  like,
  bookmark,
  getRelated,
  follow
} from '../controllers/blogController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getBlogs);
router.get('/:slug', getBlog);
router.get('/:id/related', getRelated);

// Protected routes
router.post('/', protect, authorize('Admin', 'Author'), create);
router.put('/:id', protect, authorize('Admin', 'Author'), update);
router.delete('/:id', protect, authorize('Admin', 'Author'), remove);

// Interactions
router.post('/:id/like', protect, like);
router.post('/:id/bookmark', protect, bookmark);
router.post('/author/:id/follow', protect, follow);

export default router;
