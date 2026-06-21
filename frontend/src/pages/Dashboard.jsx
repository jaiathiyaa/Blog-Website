import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title as ChartTitle,
  Tooltip,
  Legend
} from 'chart.js';
import { Eye, Heart, MessageSquare, BookOpen, User, Users, Bookmark, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../services/api.js';

// Register ChartJS elements
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ChartTitle,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      const res = await API.get('/analytics/dashboard');
      return res.data.data;
    }
  });

  if (isLoading) return <div className="spinner"></div>;
  if (error || !stats) {
    return (
      <div className="content-wrapper text-center">
        <div className="glass-panel" style={{ padding: '40px' }}>
          <h3>Access Denied / Error Fetching Analytics</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            Only authors and admins can access the dashboard.
          </p>
        </div>
      </div>
    );
  }

  const isAdmin = user?.role === 'Admin';

  // Chart configuration for Admin
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: 'Plus Jakarta Sans', weight: '600' }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8' }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8' }
      }
    }
  };

  const lineChartData = isAdmin && stats.charts
    ? {
        labels: stats.charts.monthlyBlogs.map((d) => d.month),
        datasets: [
          {
            label: 'Monthly Views',
            data: stats.charts.monthlyBlogs.map((d) => d.views),
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            fill: true,
            tension: 0.4
          }
        ]
      }
    : null;

  const barChartData = isAdmin && stats.charts
    ? {
        labels: stats.charts.monthlyBlogs.map((d) => d.month),
        datasets: [
          {
            label: 'Articles Published',
            data: stats.charts.monthlyBlogs.map((d) => d.count),
            backgroundColor: 'rgba(99, 102, 241, 0.85)',
            borderRadius: 6
          }
        ]
      }
    : null;

  return (
    <div className="content-wrapper">
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px' }}>{isAdmin ? 'System Administrator Console' : 'Creator Studio'}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          {isAdmin ? 'Real-time platform insights and user growth' : 'Analyze your story interactions and performance'}
        </p>
      </div>

      {/* Grid of Stats Cards */}
      <div className="dashboard-grid">
        {isAdmin ? (
          <>
            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Total Platform Users</div>
                <div className="stat-value">{stats.userMetrics?.totalUsers || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--accent-primary)' }}>
                <Users size={20} />
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Active Sessions</div>
                <div className="stat-value">{stats.userMetrics?.activeUsers || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--accent-secondary)' }}>
                <User size={20} />
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Total Articles</div>
                <div className="stat-value">{stats.blogMetrics?.totalBlogs || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--success)' }}>
                <FileText size={20} />
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Accumulated Views</div>
                <div className="stat-value">{stats.engagementMetrics?.totalViews || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--warning)' }}>
                <Eye size={20} />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Your Total Blogs</div>
                <div className="stat-value">{stats.blogMetrics?.totalBlogs || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--accent-primary)' }}>
                <FileText size={20} />
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Total Views</div>
                <div className="stat-value">{stats.engagementMetrics?.totalViews || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--accent-secondary)' }}>
                <Eye size={20} />
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Total Likes</div>
                <div className="stat-value">{stats.engagementMetrics?.totalLikes || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--error)' }}>
                <Heart size={20} />
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div>
                <div className="stat-title">Total Comments</div>
                <div className="stat-value">{stats.engagementMetrics?.totalComments || 0}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', color: 'var(--success)' }}>
                <MessageSquare size={20} />
              </div>
            </div>
          </>
        )}
      </div>

      {isAdmin && stats.charts ? (
        <>
          {/* Charts Grid */}
          <div className="charts-grid">
            <div className="chart-card glass-panel">
              <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--text-secondary)' }}>VIEWS GROWTH</h3>
              <div style={{ height: '280px' }}>
                <Line data={lineChartData} options={chartOptions} />
              </div>
            </div>

            <div className="chart-card glass-panel">
              <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--text-secondary)' }}>PUBLISHING FREQUENCY</h3>
              <div style={{ height: '280px' }}>
                <Bar data={barChartData} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Highlighted Blog Info */}
          <div className="charts-grid">
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h4 style={{ fontSize: '15px', color: 'var(--text-secondary)', marginBottom: '12px' }}>MOST VIEWED ARTICLE</h4>
              {stats.blogMetrics?.mostViewedBlog ? (
                <div>
                  <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>{stats.blogMetrics.mostViewedBlog.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                    Written by <strong>{stats.blogMetrics.mostViewedBlog.authorName}</strong> with{' '}
                    <strong style={{ color: 'var(--accent-secondary)' }}>{stats.blogMetrics.mostViewedBlog.views}</strong> views.
                  </p>
                  <Link to={`/blog/${stats.blogMetrics.mostViewedBlog.slug}`} className="btn btn-secondary btn-sm" style={{ marginTop: '16px' }}>
                    View Article
                  </Link>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No views recorded yet.</p>
              )}
            </div>

            <div className="glass-panel" style={{ padding: '24px' }}>
              <h4 style={{ fontSize: '15px', color: 'var(--text-secondary)', marginBottom: '12px' }}>MOST LIKED ARTICLE</h4>
              {stats.blogMetrics?.mostLikedBlog ? (
                <div>
                  <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>{stats.blogMetrics.mostLikedBlog.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                    Written by <strong>{stats.blogMetrics.mostLikedBlog.authorName}</strong> with{' '}
                    <strong style={{ color: 'var(--error)' }}>{stats.blogMetrics.mostLikedBlog.likes}</strong> likes.
                  </p>
                  <Link to={`/blog/${stats.blogMetrics.mostLikedBlog.slug}`} className="btn btn-secondary btn-sm" style={{ marginTop: '16px' }}>
                    View Article
                  </Link>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No likes recorded yet.</p>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Top blogs table for Authors */
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Your Stories Performance</h3>
          {stats.topBlogs && stats.topBlogs.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '12px 16px' }}>Title</th>
                    <th style={{ padding: '12px 16px' }}>Views</th>
                    <th style={{ padding: '12px 16px' }}>Likes</th>
                    <th style={{ padding: '12px 16px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topBlogs.map((b) => (
                    <tr key={b.slug} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                      <td style={{ padding: '12px 16px', fontWeight: '600' }}>{b.title}</td>
                      <td style={{ padding: '12px 16px' }}>{b.views}</td>
                      <td style={{ padding: '12px 16px' }}>{b.likesCount}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <Link to={`/blog/${b.slug}`} style={{ color: 'var(--accent-secondary)', fontWeight: '600' }}>
                          Read
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
              You haven't published any articles yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
