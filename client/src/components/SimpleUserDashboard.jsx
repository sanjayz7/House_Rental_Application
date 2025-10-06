import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const SimpleUserDashboard = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadData = () => {
    const savedPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    const savedNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    
    const currentUserId = user?.userId || user?.id;
    
    // Filter user's own purchases
    const userPurchases = savedPurchases.filter(purchase => 
      purchase.buyer.userId === currentUserId
    );
    
    // Filter user's notifications - include both confirmation and status updates
    const userNotifications = savedNotifications.filter(notification => 
      notification.targetUserId === currentUserId ||
      (notification.type === 'request_sent' && notification.targetUserId === currentUserId) ||
      (notification.type === 'request_status' && notification.targetUserId === currentUserId) ||
      (notification.type === 'status_update' && 
        userPurchases.some(purchase => purchase.id === notification.purchaseId))
    );
    
    setPurchases(userPurchases);
    setNotifications(userNotifications);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-warning',
      approved: 'bg-success',
      rejected: 'bg-danger'
    };
    return badges[status] || 'bg-secondary';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStats = () => {
    return {
      total: purchases.length,
      pending: purchases.filter(p => p.status === 'pending').length,
      approved: purchases.filter(p => p.status === 'approved').length,
      unread: notifications.filter(n => !n.read).length
    };
  };

  const stats = getStats();

  if (user?.role !== 'user') {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">Access denied. User privileges required.</div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">My Dashboard</h2>
      
      {/* Welcome Message */}
      <div className="alert alert-info">
        <h5>Welcome, {user?.name}!</h5>
        <p>Track your property purchase requests and get status updates here.</p>
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body text-center">
              <h4>{stats.total}</h4>
              <p className="mb-0">Total Requests</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-white">
            <div className="card-body text-center">
              <h4>{stats.pending}</h4>
              <p className="mb-0">Pending</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body text-center">
              <h4>{stats.approved}</h4>
              <p className="mb-0">Approved</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body text-center">
              <h4>{stats.unread}</h4>
              <p className="mb-0">New Updates</p>
            </div>
          </div>
        </div>
      </div>

      {/* Purchase History */}
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5>Your Purchase Requests</h5>
            </div>
            <div className="card-body">
              {purchases.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-muted">You haven't made any purchase requests yet.</p>
                  <a href="/listings" className="btn btn-primary">Browse Properties</a>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Property</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {purchases.map(purchase => (
                        <tr key={purchase.id}>
                          <td>
                            <strong>{purchase.property.title}</strong><br/>
                            <small className="text-muted">{purchase.property.address}</small>
                          </td>
                          <td>₹{purchase.property.price?.toLocaleString()}</td>
                          <td>
                            <span className={`badge ${getStatusBadge(purchase.status)}`}>
                              {purchase.status.toUpperCase()}
                            </span>
                          </td>
                          <td>{formatDate(purchase.timestamp)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Notifications */}
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5>Recent Updates</h5>
            </div>
            <div className="card-body">
              {notifications.length === 0 ? (
                <p className="text-muted">No updates yet.</p>
              ) : (
                <div className="list-group list-group-flush">
                  {notifications.slice(0, 5).map(notification => (
                    <div key={notification.id} className="list-group-item px-0">
                      <div className="d-flex w-100 justify-content-between">
                        <h6 className="mb-1">{notification.title}</h6>
                        {!notification.read && (
                          <span className="badge bg-primary">New</span>
                        )}
                      </div>
                      <p className="mb-1 small">{notification.message}</p>
                      <small className="text-muted">{formatDate(notification.timestamp)}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card mt-3">
            <div className="card-header">
              <h5>Quick Actions</h5>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <a href="/listings" className="btn btn-primary">
                  Browse Properties
                </a>
                <a href="/favorites" className="btn btn-outline-secondary">
                  View Favorites
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Purchase Timeline for the latest request */}
      {purchases.length > 0 && (
        <div className="row mt-4">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5>Latest Purchase Request Status</h5>
              </div>
              <div className="card-body">
                {(() => {
                  const latestPurchase = purchases[0];
                  return (
                    <div>
                      <h6>{latestPurchase.property.title}</h6>
                      <div className="progress mb-3">
                        <div 
                          className={`progress-bar ${latestPurchase.status === 'approved' ? 'bg-success' : latestPurchase.status === 'rejected' ? 'bg-danger' : 'bg-warning'}`}
                          style={{ width: latestPurchase.status === 'pending' ? '50%' : '100%' }}
                        >
                          {latestPurchase.status === 'pending' ? 'Under Review' : latestPurchase.status.charAt(0).toUpperCase() + latestPurchase.status.slice(1)}
                        </div>
                      </div>
                      <div className="row text-center">
                        <div className="col-4">
                          <div className="text-success">
                            <i className="fas fa-check-circle fs-4"></i>
                            <p className="small mb-0">Submitted</p>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className={latestPurchase.status !== 'pending' ? 'text-success' : 'text-muted'}>
                            <i className={`fas ${latestPurchase.status !== 'pending' ? 'fa-check-circle' : 'fa-clock'} fs-4`}></i>
                            <p className="small mb-0">Owner Review</p>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className={latestPurchase.status === 'approved' ? 'text-success' : latestPurchase.status === 'rejected' ? 'text-danger' : 'text-muted'}>
                            <i className={`fas ${latestPurchase.status === 'approved' ? 'fa-check-circle' : latestPurchase.status === 'rejected' ? 'fa-times-circle' : 'fa-clock'} fs-4`}></i>
                            <p className="small mb-0">Final Status</p>
                          </div>
                        </div>
                      </div>
                      {latestPurchase.statusNotes && (
                        <div className="alert alert-info mt-3">
                          <strong>Note:</strong> {latestPurchase.statusNotes}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleUserDashboard;