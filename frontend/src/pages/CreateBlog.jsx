import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import API from '../services/api.js';

const CATEGORIES = ['Software Engineering', 'Design', 'Technology', 'Productivity', 'Business'];

export default function CreateBlog() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tagsInput, setTagsInput] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [status, setStatus] = useState('Published');
  const [errorMsg, setErrorMsg] = useState('');

  const createBlogMutation = useMutation({
    mutationFn: async (blogData) => {
      const res = await API.post('/blogs', blogData);
      return res.data;
    },
    onSuccess: (data) => {
      navigate(`/blog/${data.data.slug}`);
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to create blog. Try again.';
      setErrorMsg(msg);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !content || !category) return;

    // Map tags input to clean trimmed array
    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    createBlogMutation.mutate({
      title,
      content,
      category,
      tags,
      coverImage,
      status
    });
  };

  return (
    <div className="content-wrapper">
      <div className="glass-panel" style={{ maxWidth: '800px', margin: '40px auto', padding: '40px' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>Write a New Story</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
          Publish your ideas, tips, and guides to developers worldwide.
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
              placeholder="e.g. Master MERN Caching in 5 Steps"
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
                <option value="Published">Publish Immediately</option>
                <option value="Draft">Save as Draft</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cover Image URL (optional)</label>
            <input
              type="url"
              className="input-control"
              placeholder="https://images.unsplash.com/photo-..."
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="input-control"
              placeholder="mern, caching, node, backend"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Story Content</label>
            <textarea
              className="input-control"
              rows="12"
              placeholder="Start writing here..."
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
            <button type="submit" className="btn btn-primary" disabled={createBlogMutation.isPending}>
              {createBlogMutation.isPending ? 'Publishing...' : status === 'Published' ? 'Publish Story' : 'Save Draft'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
