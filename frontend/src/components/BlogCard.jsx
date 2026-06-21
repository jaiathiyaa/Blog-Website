import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, BookOpen } from 'lucide-react';

export default function BlogCard({ blog }) {
  // Fallback cover image using a premium dark gradient or sample images
  const coverImage = blog.coverImage || `https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&auto=format&fit=crop&q=60`;
  const authorName = blog.author?.name || 'Anonymous';
  const authorInitials = authorName.slice(0, 2).toUpperCase();

  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <article className="blog-card glass-panel">
      <div className="blog-card-img-wrapper">
        <img src={coverImage} alt={blog.title} className="blog-card-img" loading="lazy" />
      </div>
      <div className="blog-card-content">
        <div className="blog-card-meta">
          <span className="blog-card-category">{blog.category}</span>
          <span>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <BookOpen size={12} /> {blog.readingTime} min read
          </span>
        </div>

        <Link to={`/blog/${blog.slug}`}>
          <h3 className="blog-card-title">{blog.title}</h3>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Eye size={14} /> {blog.views} views
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Heart size={14} /> {blog.likes?.length || 0} likes
          </span>
        </div>

        <div className="blog-card-author">
          <div className="avatar" style={{ width: '28px', height: '28px', fontSize: '11px' }}>
            {authorInitials}
          </div>
          <div>
            <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{authorName}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formattedDate}</div>
          </div>
        </div>
      </div>
    </article>
  );
}
