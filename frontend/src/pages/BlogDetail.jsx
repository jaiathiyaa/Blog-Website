import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector, useDispatch } from 'react-redux';
import { Heart, Bookmark, UserPlus, UserMinus, Trash2, Edit, MessageSquare } from 'lucide-react';
import API from '../services/api.js';
import { updateUser } from '../redux/authSlice.js';

export default function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [commentContent, setCommentContent] = useState('');

  // Fetch blog detail
  const { data: blog, isLoading: isLoadingBlog, error: blogError } = useQuery({
    queryKey: ['blog', slug],
    queryFn: async () => {
      const res = await API.get(`/blogs/${slug}`);
      return res.data.data;
    }
  });

  // Fetch comments
  const { data: commentsData, isLoading: isLoadingComments } = useQuery({
    queryKey: ['comments', blog?._id],
    queryFn: async () => {
      const res = await API.get(`/comments/${blog._id}`);
      return res.data;
    },
    enabled: !!blog?._id
  });

  // Fetch related blogs
  const { data: relatedBlogs } = useQuery({
    queryKey: ['related', blog?._id],
    queryFn: async () => {
      const res = await API.get(`/blogs/${blog._id}/related`);
      return res.data.data;
    },
    enabled: !!blog?._id
  });

  // Mutate Like
  const likeMutation = useMutation({
    mutationFn: async () => {
      const res = await API.post(`/blogs/${blog._id}/like`);
      return res.data;
    },
    onSuccess: (data) => {
      // Invalidate cache to refetch updated likes count
      queryClient.invalidateQueries(['blog', slug]);
    }
  });

  // Mutate Bookmark
  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      const res = await API.post(`/blogs/${blog._id}/bookmark`);
      return res.data;
    },
    onSuccess: (data) => {
      // Update local storage and Redux user bookmarks list
      const currentBookmarks = [...(user.bookmarks || [])];
      if (data.action === 'bookmarked') {
        currentBookmarks.push(blog._id);
      } else {
        const index = currentBookmarks.indexOf(blog._id);
        if (index > -1) currentBookmarks.splice(index, 1);
      }
      dispatch(updateUser({ bookmarks: currentBookmarks }));
    }
  });

  // Mutate Follow
  const followMutation = useMutation({
    mutationFn: async () => {
      const res = await API.post(`/blogs/author/${blog.author._id}/follow`);
      return res.data;
    },
    onSuccess: (data) => {
      const currentFollowing = [...(user.following || [])];
      if (data.action === 'followed') {
        currentFollowing.push(blog.author._id);
      } else {
        const index = currentFollowing.indexOf(blog.author._id);
        if (index > -1) currentFollowing.splice(index, 1);
      }
      dispatch(updateUser({ following: currentFollowing }));
    }
  });

  // Mutate Add Comment
  const addCommentMutation = useMutation({
    mutationFn: async (content) => {
      const res = await API.post('/comments', { blogId: blog._id, content });
      return res.data;
    },
    onSuccess: () => {
      setCommentContent('');
      queryClient.invalidateQueries(['comments', blog._id]);
    }
  });

  // Mutate Delete Comment
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId) => {
      await API.delete(`/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['comments', blog._id]);
    }
  });

  // Mutate Delete Blog
  const deleteBlogMutation = useMutation({
    mutationFn: async () => {
      await API.delete(`/blogs/${blog._id}`);
    },
    onSuccess: () => {
      navigate('/');
    }
  });

  if (isLoadingBlog) return <div className="spinner"></div>;
  if (blogError || !blog) return <div className="content-wrapper text-center">Blog post not found.</div>;

  const isLiked = user && blog.likes?.includes(user.id);
  const isBookmarked = user && user.bookmarks?.includes(blog._id);
  const isFollowing = user && user.following?.includes(blog.author?._id);
  const isAuthor = user && blog.author?._id === user.id;
  const isAdmin = user && user.role === 'Admin';

  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    addCommentMutation.mutate(commentContent);
  };

  return (
    <div className="content-wrapper">
      <div className="blog-detail-container">
        {/* Main Content */}
        <main className="blog-main glass-panel">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <span className="blog-card-category">{blog.category}</span>
          </div>

          <h1 className="blog-title-detail">{blog.title}</h1>

          <div className="blog-meta-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="avatar">{blog.author?.name[0].toUpperCase()}</div>
              <div>
                <div style={{ fontWeight: '600' }}>{blog.author?.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Published on {formattedDate} • {blog.readingTime} min read
                </div>
              </div>
            </div>

            {/* Interactions */}
            {isAuthenticated && !isAuthor && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => followMutation.mutate()}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                {isFollowing ? (
                  <>
                    <UserMinus size={14} /> Unfollow
                  </>
                ) : (
                  <>
                    <UserPlus size={14} /> Follow
                  </>
                )}
              </button>
            )}
          </div>

          {blog.coverImage && (
            <img
              src={blog.coverImage}
              alt={blog.title}
              style={{ width: '100%', maxHeight: '450px', objectFit: 'cover', borderRadius: '12px', marginBottom: '24px' }}
            />
          )}

          <div className="blog-content">
            {blog.content.split('\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '24px' }}>
            {blog.tags?.map((tag) => (
              <span key={tag} className="category-tag" style={{ cursor: 'default' }}>
                #{tag}
              </span>
            ))}
          </div>

          {/* User controls (Edit/Delete) */}
          {(isAuthor || isAdmin) && (
            <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid var(--border-glass)', marginTop: '32px', paddingTop: '20px' }}>
              <Link to={`/edit/${blog._id}`} className="btn btn-secondary btn-sm">
                <Edit size={14} /> Edit Story
              </Link>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this story?')) {
                    deleteBlogMutation.mutate();
                  }
                }}
              >
                <Trash2 size={14} /> Delete Story
              </button>
            </div>
          )}

          {/* Comments Section */}
          <section className="comments-section">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <MessageSquare size={18} />
              Comments ({commentsData?.data?.length || 0})
            </h3>

            {isAuthenticated ? (
              <form onSubmit={handleCommentSubmit} className="comment-input-area">
                <textarea
                  className="input-control"
                  rows="3"
                  placeholder="Share your thoughts on this story..."
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  style={{ resize: 'vertical', marginBottom: '12px' }}
                  required
                ></textarea>
                <button type="submit" className="btn btn-primary btn-sm" disabled={addCommentMutation.isPending}>
                  Post Comment
                </button>
              </form>
            ) : (
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '14px' }}>
                Please <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>log in</Link> to share comments.
              </p>
            )}

            {isLoadingComments ? (
              <div className="spinner"></div>
            ) : commentsData?.data && commentsData.data.length > 0 ? (
              <div className="comment-list">
                {commentsData.data.map((comment) => {
                  const isCommentOwner = user && comment.userId?._id === user.id;
                  const canDeleteComment = isCommentOwner || isAuthor || isAdmin;

                  return (
                    <div key={comment._id} className="comment-item">
                      <div className="comment-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: '600' }}>{comment.userId?.name || 'Anonymous'}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {canDeleteComment && (
                          <button
                            onClick={() => deleteCommentMutation.mutate(comment._id)}
                            style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <div style={{ fontSize: '14px', color: '#e2e8f0' }}>{comment.content}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: '20px 0', fontSize: '14px' }}>
                No comments yet. Be the first to start the conversation!
              </p>
            )}
          </section>
        </main>

        {/* Sidebar Interactions */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="sidebar-card glass-panel" style={{ textAlign: 'center' }}>
            <h4 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Likes & Bookmarks</h4>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
              <button
                className={`btn btn-secondary`}
                onClick={() => {
                  if (!isAuthenticated) return navigate('/login');
                  likeMutation.mutate();
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  justifyContent: 'center',
                  background: isLiked ? 'rgba(239, 68, 68, 0.15)' : 'none',
                  borderColor: isLiked ? 'var(--error)' : 'var(--border-glass)'
                }}
              >
                <Heart size={20} fill={isLiked ? 'var(--error)' : 'none'} color={isLiked ? 'var(--error)' : 'var(--text-secondary)'} />
                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>{blog.likes?.length || 0}</span>
              </button>

              <button
                className="btn btn-secondary"
                onClick={() => {
                  if (!isAuthenticated) return navigate('/login');
                  bookmarkMutation.mutate();
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  justifyContent: 'center',
                  background: isBookmarked ? 'rgba(6, 182, 212, 0.15)' : 'none',
                  borderColor: isBookmarked ? 'var(--accent-secondary)' : 'var(--border-glass)'
                }}
              >
                <Bookmark
                  size={20}
                  fill={isBookmarked ? 'var(--accent-secondary)' : 'none'}
                  color={isBookmarked ? 'var(--accent-secondary)' : 'var(--text-secondary)'}
                />
                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>Save</span>
              </button>
            </div>
          </div>

          {/* Related Blogs */}
          {relatedBlogs && relatedBlogs.length > 0 && (
            <div className="sidebar-card glass-panel">
              <h4 style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '16px' }}>More in {blog.category}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {relatedBlogs.map((rb) => (
                  <div key={rb._id} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <Link to={`/blog/${rb.slug}`} style={{ fontSize: '14px', fontWeight: '600', lineHeight: 1.3 }}>
                      {rb.title}
                    </Link>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>By {rb.author?.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
