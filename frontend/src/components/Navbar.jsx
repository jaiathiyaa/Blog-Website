import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Bell, LogOut, PlusCircle, LayoutDashboard, User } from 'lucide-react';
import { logout } from '../redux/authSlice.js';
import API from '../services/api.js';

export default function Navbar() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch notifications in background to display unread badge
  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await API.get('/notifications');
      return res.data;
    },
    enabled: isAuthenticated,
    refetchInterval: 15000 // Poll every 15s for new notifications
  });

  const unreadCount = notificationsData?.unreadCount || 0;

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await API.post('/auth/logout', { refreshToken });
      }
    } catch (err) {
      console.error('Logout API failed', err);
    } finally {
      dispatch(logout());
      navigate('/login');
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <BookOpen size={28} style={{ stroke: 'url(#brand-grad)' }} />
        <span>BloggerPro</span>
        {/* SVG Gradient definition for Lucide icon */}
        <svg width="0" height="0">
          <linearGradient id="brand-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </svg>
      </Link>

      <div className="navbar-menu">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Feed
        </Link>

        {isAuthenticated ? (
          <>
            {(user?.role === 'Author' || user?.role === 'Admin') && (
              <>
                <Link
                  to="/dashboard"
                  className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
                <Link
                  to="/create"
                  className={`nav-link ${location.pathname === '/create' ? 'active' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <PlusCircle size={16} />
                  Write
                </Link>
              </>
            )}

            <Link
              to="/notifications"
              className={`nav-link ${location.pathname === '/notifications' ? 'active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}
            >
              <Bell size={16} />
              Notifications
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-10px',
                    background: '#ef4444',
                    color: 'white',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    padding: '2px 6px',
                    borderRadius: '10px',
                    lineHeight: 1
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '12px' }}>
              <div className="avatar">
                {user?.name ? user.name[0].toUpperCase() : <User size={16} />}
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>{user?.name}</span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ padding: '6px' }}>
                <LogOut size={16} />
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to="/login" className="nav-link">
              Log In
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
