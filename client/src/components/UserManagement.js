import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './UserManagement.css';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  const fetchUsers = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await axios.get('/api/admin/users', { params });
      setUsers(response.data);
    } catch (error) {
      toast.error('Error fetching users');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await axios.put(`/api/admin/users/${userId}/approve`);
      toast.success('User approved successfully');
      fetchUsers();
    } catch (error) {
      toast.error('Error approving user');
      console.error('Error:', error);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      await axios.put(`/api/admin/users/${selectedUser}/reject`, {
        rejectionReason
      });
      toast.success('User rejected successfully');
      setShowRejectModal(false);
      setRejectionReason('');
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      toast.error('Error rejecting user');
      console.error('Error:', error);
    }
  };

  const openRejectModal = (userId) => {
    setSelectedUser(userId);
    setShowRejectModal(true);
  };

  const closeRejectModal = () => {
    setShowRejectModal(false);
    setRejectionReason('');
    setSelectedUser(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="user-management">
      <div className="page-header">
        <h1>User Management</h1>
        <div className="stats">
          <span className="stat">
            Total: {users.length}
          </span>
          <span className="stat pending">
            Pending: {users.filter(u => u.accountStatus === 'pending').length}
          </span>
          <span className="stat approved">
            Approved: {users.filter(u => u.accountStatus === 'approved').length}
          </span>
          <span className="stat rejected">
            Rejected: {users.filter(u => u.accountStatus === 'rejected').length}
          </span>
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-buttons">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All Users
          </button>
          <button
            className={filter === 'pending' ? 'active' : ''}
            onClick={() => setFilter('pending')}
          >
            Pending Approval
          </button>
          <button
            className={filter === 'approved' ? 'active' : ''}
            onClick={() => setFilter('approved')}
          >
            Approved
          </button>
          <button
            className={filter === 'rejected' ? 'active' : ''}
            onClick={() => setFilter('rejected')}
          >
            Rejected
          </button>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="no-users">
          <h3>No users found</h3>
          <p>No users match the current filter criteria.</p>
        </div>
      ) : (
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Office</th>
                <th>Status</th>
                <th>Registration Date</th>
                <th>Approved By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="user-details">
                      <strong>{user.name}</strong>
                      <br />
                      <small>{user.email}</small>
                    </div>
                  </td>
                  <td>{user.office}</td>
                  <td>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(user.accountStatus) }}
                    >
                      {user.accountStatus?.toUpperCase()}
                    </span>
                    {user.accountStatus === 'rejected' && user.rejectionReason && (
                      <div className="rejection-reason">
                        <small>Reason: {user.rejectionReason}</small>
                      </div>
                    )}
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    {user.approvedBy ? (
                      <div>
                        <strong>{user.approvedBy.name}</strong>
                        <br />
                        <small>{formatDate(user.approvedAt)}</small>
                      </div>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      {user.accountStatus === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(user._id)}
                            className="btn btn-approve"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => openRejectModal(user._id)}
                            className="btn btn-reject"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {user.accountStatus === 'rejected' && (
                        <button
                          onClick={() => handleApprove(user._id)}
                          className="btn btn-approve"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Reject User Account</h3>
            <p>Please provide a reason for rejecting this user account:</p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              rows="4"
              className="rejection-textarea"
            />
            <div className="modal-actions">
              <button onClick={closeRejectModal} className="btn btn-cancel">
                Cancel
              </button>
              <button onClick={handleReject} className="btn btn-reject">
                Reject User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
