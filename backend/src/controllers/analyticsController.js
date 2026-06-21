import * as analyticsService from '../services/analyticsService.js';

export const getDashboard = async (req, res, next) => {
  try {
    if (req.user.role === 'Admin') {
      const stats = await analyticsService.getDashboardAnalytics();
      return res.status(200).json({
        success: true,
        data: stats
      });
    } else if (req.user.role === 'Author') {
      const stats = await analyticsService.getAuthorAnalytics(req.user.id);
      return res.status(200).json({
        success: true,
        data: stats
      });
    } else {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Analytics only available for Admin and Author roles'
      });
    }
  } catch (error) {
    next(error);
  }
};
