import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardStats();
    fetchRegistrations();
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [selectedStatus]);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard-stats');
      setStats(response.data);
    } catch (error) {
      toast.error('Error fetching dashboard stats');
      console.error('Error:', error);
    }
  };

  const fetchRegistrations = async () => {
    try {
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await axios.get('/api/admin/registrations', { params });
      setRegistrations(response.data.registrations);
    } catch (error) {
      toast.error('Error fetching registrations');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(`/api/admin/registrations/${id}/approve`);
      toast.success('Registration approved successfully');
      fetchRegistrations();
      fetchDashboardStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error approving registration');
    }
  };

  const handleReject = (registration) => {
    setSelectedRegistration(registration);
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      await axios.put(`/api/admin/registrations/${selectedRegistration._id}/reject`, {
        rejectionReason
      });
      toast.success('Registration rejected');
      setShowRejectModal(false);
      setRejectionReason('');
      setSelectedRegistration(null);
      fetchRegistrations();
      fetchDashboardStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error rejecting registration');
    }
  };

  const handleComplete = async (id) => {
    try {
      await axios.put(`/api/admin/registrations/${id}/complete`);
      toast.success('Registration marked as completed');
      fetchRegistrations();
      fetchDashboardStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error completing registration');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ffc107';
      case 'approved':
        return '#28a745';
      case 'rejected':
        return '#dc3545';
      case 'completed':
        return '#17a2b8';
      default:
        return '#6c757d';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canApproveReject = (registration) => {
    return registration.status === 'pending' && ['admin', 'approver'].includes(user.role);
  };

  const canComplete = (registration) => {
    return registration.status === 'approved' && ['admin', 'reviewer'].includes(user.role);
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  const COLORS = ['#ffc107', '#28a745', '#dc3545', '#17a2b8'];

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>{user.role === 'admin' ? 'Admin' : user.role === 'approver' ? 'Approver' : 'Reviewer'} Dashboard</h1>
        <p>Welcome back, {user.name}!</p>
      </div>

      {stats && (
        <div className="stats-section">
          <div className="stats-cards">
            <div className="stat-card">
              <h3>Total Registrations</h3>
              <p className="stat-number">{stats.totalRegistrations}</p>
            </div>
            <div className="stat-card">
              <h3>Pending</h3>
              <p className="stat-number">{stats.pendingRegistrations}</p>
            </div>
            <div className="stat-card">
              <h3>Approved</h3>
              <p className="stat-number">{stats.approvedRegistrations}</p>
            </div>
            <div className="stat-card">
              <h3>Rejected</h3>
              <p className="stat-number">{stats.rejectedRegistrations}</p>
            </div>
            <div className="stat-card">
              <h3>Completed</h3>
              <p className="stat-number">{stats.completedRegistrations}</p>
            </div>
          </div>

          <div className="charts-section">
            <div className="chart-container">
              <h3>Registration Status Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.statusStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, count }) => `${status}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {stats.statusStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>Registration Status Overview</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.statusStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="registrations-section">
        <div className="section-header">
          <h2>Vehicle Registrations</h2>
          <div className="filter-controls">
            <select 
              value={selectedStatus} 
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="status-filter"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="registrations-table">
          {registrations.length === 0 ? (
            <p>No registrations found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Purpose</th>
                  <th>Date & Time</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((registration) => (
                  <tr key={registration._id}>
                    <td>
                      <div>
                        <strong>{registration.employeeName}</strong>
                        <br />
                        <small>{registration.email}</small>
                      </div>
                    </td>
                    <td>{registration.purpose}</td>
                    <td>{formatDate(registration.dateTime)}</td>
                    <td>
                      {registration.pickupLocation} → {registration.destination}
                    </td>
                    <td>
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(registration.status) }}
                      >
                        {registration.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {canApproveReject(registration) && (
                          <>
                            <button 
                              onClick={() => handleApprove(registration._id)}
                              className="btn btn-success btn-sm"
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => handleReject(registration)}
                              className="btn btn-danger btn-sm"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {canComplete(registration) && (
                          <button 
                            onClick={() => handleComplete(registration._id)}
                            className="btn btn-info btn-sm"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Reject Registration</h3>
            <p>Please provide a reason for rejecting this registration:</p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              rows="4"
              className="form-control"
            />
            <div className="modal-actions">
              <button onClick={confirmReject} className="btn btn-danger">
                Confirm Reject
              </button>
              <button 
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                  setSelectedRegistration(null);
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
