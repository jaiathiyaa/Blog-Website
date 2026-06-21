import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import API from '../services/api.js';

const CATEGORIES = ['Software Engineering', 'Design', 'Technology', 'Productivity', 'Business'];

export default function EditBlog() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [status, setStatus] = useState('Published');
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch current blog details
  const { data: blog, isLoading } = useQuery({
    queryKey: ['blog', slug],
    queryFn: async () => {
      const res = await API.get(`/blogs/${slug}`);
      return res.data.data;
    }
  });

  // Populate form fields
  useEffect(() => {
    if (blog) {
      setTitle(blog.title || '');
      setContent(blog.content || '');
      setCategory(blog.category || CATEGORIES[0]);
      setTagsInput(blog.tags?.join(', ') || '');
      setCoverImage(blog.coverImage || '');
      setStatus(blog.status || 'Published');
    }
  }, [blog]);

  const updateBlogMutation = useMutation({
    mutationFn: async (updatedData) => {
      const res = await API.put(`/blogs/${blog._id}`, updatedData);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['blog', slug]);
      navigate(`/blog/${data.data.slug}`);
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to update blog. Try again.';
      setErrorMsg(msg);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !content || !category) return;

    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    updateBlogMutation.mutate({
      title,
      content,
      category,
      tags,
      coverImage,
      status
    });
  };

  if (isLoading) return <div className="spinner"></div>;

  return (
    <div className="content-wrapper">
      <div className="glass-panel" style={{ maxWidth: '800px', margin: '40px auto', padding: '40px' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>Edit Your Story</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
          Make changes to your article and save them below.
        </p>

        {errorMsg && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--error)', color: '#fca5a5', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Story Title</label>
            <input
              type="text"
              className="input-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="input-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', cursor: 'pointer' }}
                required
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Publishing Status</label>
              <select
                className="input-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', cursor: 'pointer' }}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cover Image URL (optional)</label>
            <input
              type="url"
              className="input-control"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="input-control"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Story Content</label>
            <textarea
              className="input-control"
              rows="12"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
              required
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '32px' }}>
            <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={updateBlogMutation.isPending}>
              {updateBlogMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
