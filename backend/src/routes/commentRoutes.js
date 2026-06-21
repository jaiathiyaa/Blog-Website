import express from 'express';
import { add, getBlogComments, remove } from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route to get comments for a blog
router.get('/:blogId', getBlogComments);

// Protected routes to add and delete comments
router.post('/', protect, add);
router.delete('/:id', protect, remove);

export default router;
