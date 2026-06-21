import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, CheckSquare, BellOff, Heart, MessageSquare, UserPlus, BookOpen } from 'lucide-react';
import API from '../services/api.js';

export default function Notifications() {
  const queryClient = useQueryClient();

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await API.get('/notifications');
      return res.data;
    }
  });

  const markReadMutation = useMutation({
    mutationFn: async (id) => {
      await API.put(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
    }
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await API.put('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
    }
  });

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return <Heart size={16} style={{ color: 'var(--error)' }} />;
      case 'comment':
        return <MessageSquare size={16} style={{ color: 'var(--accent-secondary)' }} />;
      case 'follow':
        return <UserPlus size={16} style={{ color: 'var(--accent-primary)' }} />;
      case 'publish':
        return <BookOpen size={16} style={{ color: 'var(--success)' }} />;
      default:
        return <Check size={16} />;
    }
  };

  const getNotificationText = (notif) => {
    const senderName = notif.sender?.name || 'Someone';
    const blogTitle = notif.blog?.title ? `"${notif.blog.title.slice(0, 30)}..."` : 'your story';

    switch (notif.type) {
      case 'like':
        return (
          <span>
            <strong>{senderName}</strong> liked your article{' '}
            {notif.blog ? <Link to={`/blog/${notif.blog.slug}`} style={{ color: 'var(--accent-secondary)', fontWeight: '600' }}>{blogTitle}</Link> : blogTitle}
          </span>
        );
      case 'comment':
        return (
          <span>
            <strong>{senderName}</strong> commented on{' '}
            {notif.blog ? <Link to={`/blog/${notif.blog.slug}`} style={{ color: 'var(--accent-secondary)', fontWeight: '600' }}>{blogTitle}</Link> : blogTitle}
          </span>
        );
      case 'follow':
        return (
          <span>
            <strong>{senderName}</strong> started following you
          </span>
        );
      case 'publish':
        return (
          <span>
            <strong>{senderName}</strong> published a new story{' '}
            {notif.blog ? <Link to={`/blog/${notif.blog.slug}`} style={{ color: 'var(--accent-secondary)', fontWeight: '600' }}>{blogTitle}</Link> : blogTitle}
          </span>
        );
      default:
        return <span>Notification from {senderName}</span>;
    }
  };

  if (isLoading) return <div className="spinner"></div>;

  const notifications = notificationsData?.data || [];
  const unreadCount = notificationsData?.unreadCount || 0;

  return (
    <div className="content-wrapper" style={{ maxWidth: '700px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px' }}>Notifications</h2>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllReadMutation.mutate()}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            disabled={markAllReadMutation.isPending}
          >
            <CheckSquare size={14} /> Mark all read
          </button>
        )}
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {notifications.length > 0 ? (
          <div>
            {notifications.map((notif) => (
              <div key={notif._id} className={`notification-item ${!notif.read ? 'unread' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: 'var(--bg-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid var(--border-glass)'
                    }}
                  >
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div>
                    <div className="notification-text">{getNotificationText(notif)}</div>
                    <div className="notification-time">
                      {new Date(notif.createdAt).toLocaleDateString()} at{' '}
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {!notif.read && (
                  <button
                    onClick={() => markReadMutation.mutate(notif._id)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '4px 8px', fontSize: '11px' }}
                    disabled={markReadMutation.isPending}
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <BellOff size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>You have no notifications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
