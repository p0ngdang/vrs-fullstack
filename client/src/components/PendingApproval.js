import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './PendingApproval.css';

const PendingApproval = () => {
  const { user, logout, refreshUser } = useAuth();
  const [checking, setChecking] = useState(false);

  const handleCheckStatus = async () => {
    setChecking(true);
    const updatedUser = await refreshUser();
    setChecking(false);
    
    if (updatedUser && updatedUser.accountStatus === 'approved') {
      window.location.reload(); // Refresh to redirect to dashboard
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="pending-approval-container">
      <div className="pending-approval-card">
        <div className="pending-icon">
          <div className="clock-icon">⏳</div>
        </div>
        
        <h2>Account Pending Approval</h2>
        
        <div className="user-info">
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Office:</strong> {user?.office}</p>
        </div>
        
        <div className="pending-message">
          <p>
            Your account has been created successfully and is currently pending admin approval. 
            You will be able to access the dashboard once an administrator approves your account.
          </p>
          
          <div className="status-info">
            <div className="status-badge pending">
              {user?.accountStatus?.toUpperCase()}
            </div>
          </div>
        </div>
        
        <div className="pending-actions">
          <button 
            onClick={handleCheckStatus} 
            className="btn btn-primary"
            disabled={checking}
          >
            {checking ? 'Checking...' : 'Check Status'}
          </button>
          
          <button 
            onClick={handleLogout} 
            className="btn btn-secondary"
          >
            Logout
          </button>
        </div>
        
        <div className="help-text">
          <p>
            <strong>Need help?</strong> Contact your system administrator for assistance with account approval.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PendingApproval;
