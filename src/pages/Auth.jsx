import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, register } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('user');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    chefName: '',
    gender: 'female'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Toggle login/register based on query param ?mode=register or ?mode=login
  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'register') {
      setIsLogin(false);
    } else if (mode === 'login') {
      setIsLogin(true);
    }
    setError('');
    setSuccess('');
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        navigate(user.role === 'cook' ? '/cook-dashboard' : '/dashboard', { replace: true });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    if (!isLogin) {
      // Registration validation
      if (!formData.name.trim()) {
        setError('Full name is required.');
        return;
      }
      if (role === 'cook' && !formData.chefName.trim()) {
        setError('Chef Name / Kitchen Name is required.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== formData.confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        setSuccess('Login successful');
      } else {
        const additionalData = {
          name: formData.name.trim(),
          role,
          chefName: role === 'cook' ? formData.chefName.trim() : null,
          gender: formData.gender,
          image: role === 'cook' ? (formData.gender === 'male' ? '/assets/male_chef_avatar.png' : '/assets/female_chef_avatar.png') : null,
        };
        await register(email, password, additionalData);
        setSuccess('Registration successful');
      }
    } catch (err) {
      console.error(err);
      const msg = err?.message || String(err || '');
      if (msg.toLowerCase().includes('user not found')) {
        setError('User not found');
      } else if (msg.toLowerCase().includes('incorrect password')) {
        setError('Incorrect password');
      } else {
        setError(msg || 'Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="auth-page">
      <div className="auth-container animate-fade-in">
        <div className="auth-header">
          <h2>{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
          <p className="text-muted">
            {isLogin
              ? 'Enter your details to access your account'
              : 'Join HomeChef Connect today'}
          </p>
        </div>

        {!isLogin && (
          <div className="role-selector">
            <button
              type="button"
              className={`role-btn ${role === 'user' ? 'active' : ''}`}
              onClick={() => setRole('user')}
            >
              I'm a Foodie
            </button>
            <button
              type="button"
              className={`role-btn ${role === 'cook' ? 'active' : ''}`}
              onClick={() => setRole('cook')}
            >
              I'm a Home Cook
            </button>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="error-message" style={{
              color: '#d32f2f', 
              marginBottom: '1rem', 
              background: '#ffebee', 
              padding: '0.75rem', 
              borderRadius: '8px', 
              fontSize: '0.9rem',
              fontWeight: '500'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div className="success-message" style={{
              color: '#2e7d32', 
              marginBottom: '1rem', 
              background: '#e8f5e9', 
              padding: '0.75rem', 
              borderRadius: '8px', 
              fontSize: '0.9rem',
              fontWeight: '500'
            }}>
              {success}
            </div>
          )}
          
          {!isLogin && (
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input-field"
                placeholder="John Doe"
                required
              />
            </div>
          )}

          {!isLogin && role === 'cook' && (
            <>
              <div className="input-group">
                <label>Chef Name / Kitchen Name</label>
                <input
                  type="text"
                  name="chefName"
                  value={formData.chefName}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., Varshini Foods"
                  required
                />
              </div>
              <div className="input-group">
                <label>Chef Avatar Profile (Gender)</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="female">Female Chef</option>
                  <option value="male">Male Chef</option>
                </select>
              </div>
            </>
          )}

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              placeholder="john@example.com"
              required
            />
          </div>
          
          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>

          {!isLogin && (
            <div className="input-group">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input-field"
                placeholder="••••••••"
                required
              />
            </div>
          )}

          <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1rem'}}>
            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
            </button>
          </div>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button 
              className="btn-link" 
              type="button" 
              onClick={() => { 
                setIsLogin(!isLogin); 
                setError(''); 
                setSuccess('');
              }}
            >
              {isLogin ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
