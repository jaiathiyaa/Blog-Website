import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Eye, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../services/api.js';
import BlogCard from '../components/BlogCard.jsx';

const CATEGORIES = ['All', 'Software Engineering', 'Design', 'Technology', 'Productivity', 'Business'];

export default function Home() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch blogs using react-query
  const { data: blogsData, isLoading: isLoadingBlogs } = useQuery({
    queryKey: ['blogs', selectedCategory, searchTerm],
    queryFn: async () => {
      const params = {
        page: 1,
        limit: 12,
        search: searchTerm,
        category: selectedCategory === 'All' ? '' : selectedCategory
      };
      const res = await API.get('/blogs', { params });
      return res.data.data;
    }
  });

  // Fetch trending blogs (sorted by views)
  const { data: trendingBlogs, isLoading: isLoadingTrending } = useQuery({
    queryKey: ['blogs', 'trending'],
    queryFn: async () => {
      const params = {
        page: 1,
        limit: 5,
        sortBy: 'views'
      };
      const res = await API.get('/blogs', { params });
      return res.data.data;
    }
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchTerm(search);
  };

  return (
    <div className="content-wrapper">
      <header className="hero">
        <h1>Read stories that inspire.</h1>
        <p>Explore design ideas, development tricks, technical architectures, and developer stories.</p>
      </header>

      <form onSubmit={handleSearchSubmit} className="search-container" style={{ margin: '0 auto 32px' }}>
        <input
          type="text"
          placeholder="Search articles by title, tags, or content..."
          className="input-control"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          <Search size={18} />
          Search
        </button>
      </form>

      <div className="categories-bar" style={{ justifyContent: 'center', marginBottom: '40px' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`category-tag ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="blog-detail-container">
        {/* Left Side: Blogs List */}
        <div>
          <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Recent Articles</h2>

          {isLoadingBlogs ? (
            <div className="spinner"></div>
          ) : blogsData?.length > 0 ? (
            <div className="blog-grid" style={{ margin: 0 }}>
              {blogsData.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No blogs found. Be the first to create one!
            </div>
          )}
        </div>

        {/* Right Side: Trending Blogs */}
        <aside className="sidebar-card glass-panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', marginBottom: '20px' }}>
            <TrendingUp size={18} style={{ color: 'var(--accent-secondary)' }} />
            Trending Stories
          </h3>

          {isLoadingTrending ? (
            <div className="spinner" style={{ margin: '20px auto' }}></div>
          ) : trendingBlogs && trendingBlogs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {trendingBlogs.map((tb, idx) => (
                <div key={tb._id} style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
                  <span style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-muted)', opacity: '0.4', lineHeight: 1 }}>
                    0{idx + 1}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <Link to={`/blog/${tb.slug}`} style={{ fontWeight: '600', fontSize: '14px', lineHeight: '1.3' }}>
                      {tb.title}
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                      <span>{tb.author?.name}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Eye size={12} /> {tb.views}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>No trending blogs yet.</div>
          )}
        </aside>
      </div>
    </div>
  );
}
