import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const UserDashboard = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await axios.get('/api/registrations/my-registrations');
      setRegistrations(response.data);
    } catch (error) {
      toast.error('Error fetching registrations');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      case 'completed': return '#6f42c1';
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
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name}!</h1>
        <p>Manage your vehicle registrations</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Registrations</h3>
          <p className="stat-number">{registrations.length}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-number">
            {registrations.filter(r => r.status === 'pending').length}
          </p>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <p className="stat-number">
            {registrations.filter(r => r.status === 'approved').length}
          </p>
        </div>
        <div className="stat-card">
          <h3>Cancelled</h3>
          <p className="stat-number">
            {registrations.filter(r => r.status === 'rejected').length}
          </p>
        </div>
      </div>

      <div className="recent-registrations">
        <h2>Recent Registrations</h2>
        {registrations.length === 0 ? (
          <div className="no-data">
            <p>No registrations found. <Link to="/register-vehicle">Create your first registration</Link></p>
          </div>
        ) : (
          <div className="registrations-grid">
            {registrations.slice(0, 3).map((registration) => (
              <div key={registration._id} className="registration-card">
                <div className="card-header">
                  <h3>{registration.purpose}</h3>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(registration.status) }}
                  >
                    {registration.status.toUpperCase()}
                  </span>
                </div>
                <div className="card-content">
                  <p><strong>Date:</strong> {formatDate(registration.dateTime)}</p>
                  <p><strong>Route:</strong> {registration.pickupLocation} → {registration.destination}</p>
                  <p><strong>Persons:</strong> {registration.numberOfPersons}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bottom-actions">
        <Link to="/my-registrations" className="action-button secondary">
          View All Registrations
        </Link>
        <Link to="/register-vehicle" className="action-button primary">
          Register New Vehicle
        </Link>
      </div>
    </div>
  );
};

export default UserDashboard;
