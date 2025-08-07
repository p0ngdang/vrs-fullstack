import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      if (user.accountStatus === 'pending') {
        // Stay on current page to show pending approval
        return;
      } else if (user.accountStatus === 'approved') {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard');
      } else if (user.accountStatus === 'rejected') {
        toast.error(`Account rejected: ${user.rejectionReason}`);
      }
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      if (result.accountStatus === 'pending') {
        toast.info('Account pending admin approval');
      } else if (result.accountStatus === 'approved') {
        toast.success('Login successful!');
      } else if (result.accountStatus === 'rejected') {
        toast.error(result.message);
      }
    } else {
      toast.error(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login</h2>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />
          </div>
          
          <button 
            type="submit" 
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <p className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
        
        <div className="demo-accounts">
          <h4>Demo Accounts:</h4>
          <p><strong>Admin:</strong> admin@example.com / admin123</p>
          <p><strong>Approver:</strong> approver@example.com / approver123</p>
          <p><strong>Reviewer:</strong> reviewer@example.com / reviewer123</p>
          <p><strong>User:</strong> john@example.com / user123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
