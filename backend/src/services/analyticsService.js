import Blog from '../models/Blog.js';
import User from '../models/User.js';
import Comment from '../models/Comment.js';

export const getDashboardAnalytics = async () => {
  // Blog metrics
  const totalBlogs = await Blog.countDocuments({ isDeleted: false });
  const publishedBlogs = await Blog.countDocuments({ status: 'Published', isDeleted: false });
  const draftBlogs = await Blog.countDocuments({ status: 'Draft', isDeleted: false });

  const mostViewedBlogResult = await Blog.findOne({ isDeleted: false })
    .sort({ views: -1 })
    .populate('author', 'name')
    .select('title slug views author')
    .lean();

  const mostLikedBlogResult = await Blog.aggregate([
    { $match: { isDeleted: false } },
    { $project: { title: 1, slug: 1, likesCount: { $size: '$likes' }, author: 1 } },
    { $sort: { likesCount: -1 } },
    { $limit: 1 }
  ]);
  let mostLikedBlog = null;
  if (mostLikedBlogResult.length > 0) {
    mostLikedBlog = mostLikedBlogResult[0];
    await Blog.populate(mostLikedBlog, { path: 'author', select: 'name' });
  }

  // User metrics
  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({
    refreshTokens: { $exists: true, $not: { $size: 0 } }
  });

  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const newUsersThisMonth = await User.countDocuments({
    createdAt: { $gte: startOfMonth }
  });

  // Engagement metrics
  const engagementStats = await Blog.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: null,
        totalViews: { $sum: '$views' },
        totalLikes: { $sum: { $size: '$likes' } },
        totalBookmarks: { $sum: { $size: '$bookmarks' } }
      }
    }
  ]);

  const totalComments = await Comment.countDocuments({ isDeleted: false });

  const views = engagementStats[0]?.totalViews || 0;
  const likes = engagementStats[0]?.totalLikes || 0;
  const bookmarks = engagementStats[0]?.totalBookmarks || 0;

  // Monthly trends for Chart.js
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);

  const monthlyBlogStats = await Blog.aggregate([
    { $match: { isDeleted: false, createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 },
        views: { $sum: '$views' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  const monthlyUserStats = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  return {
    blogMetrics: {
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      mostViewedBlog: mostViewedBlogResult
        ? { title: mostViewedBlogResult.title, slug: mostViewedBlogResult.slug, views: mostViewedBlogResult.views, authorName: mostViewedBlogResult.author?.name }
        : null,
      mostLikedBlog: mostLikedBlog
        ? { title: mostLikedBlog.title, slug: mostLikedBlog.slug, likes: mostLikedBlog.likesCount, authorName: mostLikedBlog.author?.name }
        : null
    },
    userMetrics: {
      totalUsers,
      activeUsers,
      newUsersThisMonth
    },
    engagementMetrics: {
      totalViews: views,
      totalLikes: likes,
      totalComments,
      totalBookmarks: bookmarks
    },
    charts: {
      monthlyBlogs: monthlyBlogStats.map(stat => ({
        month: `${stat._id.year}-${String(stat._id.month).padStart(2, '0')}`,
        count: stat.count,
        views: stat.views
      })),
      monthlyUsers: monthlyUserStats.map(stat => ({
        month: `${stat._id.year}-${String(stat._id.month).padStart(2, '0')}`,
        count: stat.count
      }))
    }
  };
};

export const getAuthorAnalytics = async (authorId) => {
  const totalBlogs = await Blog.countDocuments({ author: authorId, isDeleted: false });
  const publishedBlogs = await Blog.countDocuments({ author: authorId, status: 'Published', isDeleted: false });
  const draftBlogs = await Blog.countDocuments({ author: authorId, status: 'Draft', isDeleted: false });

  const authorBlogs = await Blog.find({ author: authorId, isDeleted: false }).select('_id likes views').lean();

  const totalViews = authorBlogs.reduce((sum, b) => sum + (b.views || 0), 0);
  const totalLikes = authorBlogs.reduce((sum, b) => sum + (b.likes?.length || 0), 0);

  const blogIds = authorBlogs.map(b => b._id);
  const totalComments = await Comment.countDocuments({ blogId: { $in: blogIds }, isDeleted: false });

  const topBlogs = await Blog.find({ author: authorId, isDeleted: false })
    .sort({ views: -1 })
    .limit(5)
    .select('title slug views likes')
    .lean();

  return {
    blogMetrics: {
      totalBlogs,
      publishedBlogs,
      draftBlogs
    },
    engagementMetrics: {
      totalViews,
      totalLikes,
      totalComments
    },
    topBlogs: topBlogs.map(b => ({
      title: b.title,
      slug: b.slug,
      views: b.views,
      likesCount: b.likes?.length || 0
    }))
  };
};
