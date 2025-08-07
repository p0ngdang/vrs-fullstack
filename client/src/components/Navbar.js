import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          Vehicle Registration System
        </Link>
        
        <div className="navbar-menu">
          {user ? (
            <>
              <span className="navbar-user">
                Welcome, {user.name} ({user.role})
                {user.accountStatus === 'pending' && (
                  <span className="pending-indicator"> - Pending Approval</span>
                )}
              </span>
              
              {user.role === 'admin' && user.accountStatus === 'approved' ? (
                <>
                  <Link to="/admin" className="navbar-link">
                    Admin Dashboard
                  </Link>
                  <Link to="/admin/users" className="navbar-link">
                    User Management
                  </Link>
                </>
              ) : user.role === 'approver' && user.accountStatus === 'approved' ? (
                <>
                  <Link to="/admin" className="navbar-link">
                    Approver Dashboard
                  </Link>
                </>
              ) : user.role === 'reviewer' && user.accountStatus === 'approved' ? (
                <>
                  <Link to="/admin" className="navbar-link">
                    Reviewer Dashboard
                  </Link>
                </>
              ) : user.accountStatus === 'approved' ? (
                <>
                  <Link to="/dashboard" className="navbar-link">
                    Dashboard
                  </Link>
                  <Link to="/register-vehicle" className="navbar-link">
                    Register Vehicle
                  </Link>
                  <Link to="/my-registrations" className="navbar-link">
                    My Registrations
                  </Link>
                </>
              ) : null}
              
              <button onClick={handleLogout} className="navbar-button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Login
              </Link>
              <Link to="/register" className="navbar-link">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
