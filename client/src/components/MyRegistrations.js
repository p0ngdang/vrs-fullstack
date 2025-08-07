import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './MyRegistrations.css';

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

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

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this registration?')) {
      try {
        await axios.delete(`/api/registrations/${id}`);
        toast.success('Registration deleted successfully');
        fetchRegistrations();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error deleting registration');
        console.error('Error:', error);
      }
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

  const filteredRegistrations = registrations.filter(registration => {
    if (filter === 'all') return true;
    return registration.status === filter;
  });

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="my-registrations">
      <div className="page-header">
        <h1>My Vehicle Registrations</h1>
      </div>

      <div className="filter-section">
        <div className="filter-buttons">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All ({registrations.length})
          </button>
          <button
            className={filter === 'pending' ? 'active' : ''}
            onClick={() => setFilter('pending')}
          >
            Pending ({registrations.filter(r => r.status === 'pending').length})
          </button>
          <button
            className={filter === 'approved' ? 'active' : ''}
            onClick={() => setFilter('approved')}
          >
            Approved ({registrations.filter(r => r.status === 'approved').length})
          </button>
          <button
            className={filter === 'rejected' ? 'active' : ''}
            onClick={() => setFilter('rejected')}
          >
            Rejected ({registrations.filter(r => r.status === 'rejected').length})
          </button>
          <button
            className={filter === 'completed' ? 'active' : ''}
            onClick={() => setFilter('completed')}
          >
            Completed ({registrations.filter(r => r.status === 'completed').length})
          </button>
        </div>
      </div>

      {filteredRegistrations.length === 0 ? (
        <div className="no-registrations">
          <h3>No registrations found</h3>
          <p>
            {filter === 'all' 
              ? "You haven't submitted any vehicle registrations yet."
              : `No ${filter} registrations found.`
            }
          </p>
        </div>
      ) : (
        <div className="registrations-grid">
          {filteredRegistrations.map((registration) => (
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
                <div className="info-row">
                  <span className="label">Employee:</span>
                  <span className="value">{registration.employeeName}</span>
                </div>
                <div className="info-row">
                  <span className="label">Office:</span>
                  <span className="value">{registration.office}</span>
                </div>
                <div className="info-row">
                  <span className="label">Email:</span>
                  <span className="value">{registration.email}</span>
                </div>
                <div className="info-row">
                  <span className="label">Contact Number:</span>
                  <span className="value">{registration.contactNumber}</span>
                </div>
                <div className="info-row">
                  <span className="label">From:</span>
                  <span className="value">{registration.pickupLocation}</span>
                </div>
                <div className="info-row">
                  <span className="label">To:</span>
                  <span className="value">{registration.destination}</span>
                </div>
                <div className="info-row">
                  <span className="label">Number of Persons:</span>
                  <span className="value">{registration.numberOfPersons}</span>
                </div>
                <div className="info-row">
                  <span className="label">Date & Time:</span>
                  <span className="value">{formatDate(registration.dateTime)}</span>
                </div>
                <div className="info-row">
                  <span className="label">Purpose:</span>
                  <span className="value">{registration.purpose}</span>
                </div>
                <div className="info-row">
                  <span className="label">Details:</span>
                  <span className="value">{registration.details}</span>
                </div>
                <div className="info-row">
                  <span className="label">Submitted:</span>
                  <span className="value">{formatDate(registration.createdAt)}</span>
                </div>

                {registration.status === 'rejected' && registration.rejectionReason && (
                  <div className="rejection-section">
                    <span className="label">Rejection Reason:</span>
                    <span className="rejection-reason">{registration.rejectionReason}</span>
                  </div>
                )}

                {registration.approvedBy && (
                  <div className="info-row">
                    <span className="label">
                      {registration.status === 'rejected' ? 'Rejected by:' : 'Approved by:'}
                    </span>
                    <span className="value">
                      {registration.approvedBy.name} on {formatDate(registration.approvedAt)}
                    </span>
                  </div>
                )}
              </div>

              {registration.status === 'pending' && (
                <div className="card-actions">
                  <button
                    onClick={() => handleDelete(registration._id)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;
