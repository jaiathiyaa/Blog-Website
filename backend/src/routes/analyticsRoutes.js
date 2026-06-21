import express from 'express';
import { getDashboard } from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Analytics dashboard is protected
router.get('/dashboard', protect, getDashboard);

export default router;
