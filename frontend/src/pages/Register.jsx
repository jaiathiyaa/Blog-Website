import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation } from '@tanstack/react-query';
import { loginStart, loginSuccess, loginFailure } from '../redux/authSlice.js';
import API from '../services/api.js';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Reader');
  const [errorMsg, setErrorMsg] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const registerMutation = useMutation({
    mutationFn: async (payload) => {
      dispatch(loginStart());
      const res = await API.post('/auth/register', payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      // Direct login on successful registration
      dispatch(loginSuccess(data));
      navigate('/');
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Registration failed. Try again.';
      dispatch(loginFailure(msg));
      setErrorMsg(msg);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    registerMutation.mutate({ name, email, password, role });
  };

  return (
    <div className="content-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 150px)' }}>
      <div className="form-container glass-panel" style={{ margin: 0 }}>
        <h2 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '28px' }}>Create Account</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '14px' }}>
          Join the ultimate community of developers and writers
        </p>

        {errorMsg && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--error)', color: '#fca5a5', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="input-control"
              placeholder="Alex Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="input-control"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="input-control"
              placeholder="•••••••• (Min. 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Are you a Reader or Writer?</label>
            <select
              className="input-control"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', cursor: 'pointer' }}
            >
              <option value="Reader">Reader (browse, follow, comment, like)</option>
              <option value="Author">Author (write posts, view dashboard analytics)</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
