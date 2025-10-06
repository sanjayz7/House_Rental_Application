import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LightweightAdminDashboard = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('purchases');
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    const savedPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    const savedNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    setPurchases(savedPurchases);
    setNotifications(savedNotifications);
  };

  const updatePurchaseStatus = (purchaseId, status) => {
    setLoading(true);
    const updatedPurchases = purchases.map(purchase => 
      purchase.id === purchaseId 
        ? { ...purchase, status, statusUpdatedAt: new Date().toISOString() }
        : purchase
    );
    
    setPurchases(updatedPurchases);
    localStorage.setItem('purchases', JSON.stringify(updatedPurchases));
    
    // Create status notification
    const purchase = purchases.find(p => p.id === purchaseId);
    const statusNotification = {
      id: `status_${Date.now()}`,
      title: status === 'approved' ? 'Purchase Approved' : 'Purchase Rejected',
      message: `Purchase for "${purchase?.property.title}" has been ${status}`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'status_update'
    };

    const updatedNotifications = [statusNotification, ...notifications];
    setNotifications(updatedNotifications);
    localStorage.setItem('notifications', JSON.stringify(updatedNotifications));
    
    toast.success(`Purchase ${status} successfully!`);
    setSelectedPurchase(null);
    setLoading(false);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-warning text-dark',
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

  if (user?.role !== 'admin') {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">Access denied. Admin privileges required.</div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h2 className="text-primary">
            <i className="bi bi-speedometer2 me-2"></i>
            Admin Dashboard
          </h2>
          <p className="text-muted">Manage purchase requests and notifications</p>
        </div>
      </div>
      
      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h3 className="mb-0">{stats.total}</h3>
                  <small>Total Requests</small>
                </div>
                <i className="bi bi-collection" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card bg-warning text-dark">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h3 className="mb-0">{stats.pending}</h3>
                  <small>Pending</small>
                </div>
                <i className="bi bi-clock-history" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h3 className="mb-0">{stats.approved}</h3>
                  <small>Approved</small>
                </div>
                <i className="bi bi-check-circle" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h3 className="mb-0">{stats.unread}</h3>
                  <small>Notifications</small>
                </div>
                <i className="bi bi-bell" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'purchases' ? 'active' : ''}`}
            onClick={() => setActiveTab('purchases')}
          >
            <i className="bi bi-house-check me-1"></i>
            Purchase Requests ({purchases.length})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <i className="bi bi-bell me-1"></i>
            Notifications 
            {stats.unread > 0 && (
              <span className="badge bg-danger ms-1">{stats.unread}</span>
            )}
          </button>
        </li>
      </ul>

      {/* Purchase Requests Tab */}
      {activeTab === 'purchases' && (
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">Purchase Requests (View Only)</h5>
            <small className="text-muted">Only house owners can approve/reject purchase requests</small>
          </div>
          <div className="card-body">
            {loading && (
              <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            )}
            
            {purchases.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-inbox" style={{ fontSize: '3rem' }}></i>
                <p className="mt-3">No purchase requests found</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Property</th>
                      <th>Buyer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map(purchase => (
                      <tr key={purchase.id}>
                        <td>
                          <strong className="text-truncate d-block" style={{ maxWidth: '200px' }}>
                            {purchase.property.title}
                          </strong>
                          <small className="text-muted">
                            <i className="bi bi-geo-alt me-1"></i>
                            {purchase.property.address}
                          </small>
                        </td>
                        <td>
                          <strong>{purchase.buyer.name}</strong><br/>
                          <small className="text-muted">{purchase.buyer.email}</small>
                        </td>
                        <td className="text-success fw-bold">
                          ₹{purchase.property.price?.toLocaleString()}
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(purchase.status)}`}>
                            {purchase.status.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <small>{formatDate(purchase.timestamp)}</small>
                        </td>
                        <td>
                          <button 
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setSelectedPurchase(purchase)}
                            data-bs-toggle="modal" 
                            data-bs-target="#purchaseModal"
                          >
                            <i className="bi bi-eye"></i> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">System Notifications</h5>
          </div>
          <div className="card-body">
            {notifications.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-bell-slash" style={{ fontSize: '3rem' }}></i>
                <p className="mt-3">No notifications found</p>
              </div>
            ) : (
              <div className="list-group list-group-flush">
                {notifications.map(notification => (
                  <div 
                    key={notification.id} 
                    className={`list-group-item ${!notification.read ? 'bg-light border-start border-primary border-3' : ''}`}
                  >
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1">
                        {notification.title}
                        {!notification.read && (
                          <span className="badge bg-primary ms-2">New</span>
                        )}
                      </h6>
                      <small className="text-muted">{formatDate(notification.timestamp)}</small>
                    </div>
                    <p className="mb-1">{notification.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Purchase Details Modal */}
      {selectedPurchase && (
        <div className="modal fade" id="purchaseModal" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Purchase Request Details</h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary">Property Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Title:</strong></td>
                        <td>{selectedPurchase.property.title}</td>
                      </tr>
                      <tr>
                        <td><strong>Address:</strong></td>
                        <td>{selectedPurchase.property.address}</td>
                      </tr>
                      <tr>
                        <td><strong>Price:</strong></td>
                        <td className="text-success">₹{selectedPurchase.property.price?.toLocaleString()}</td>
                      </tr>
                      <tr>
                        <td><strong>Area:</strong></td>
                        <td>{selectedPurchase.property.area}</td>
                      </tr>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-primary">Buyer Information</h6>
                    <table className="table table-sm">
                      <tr>
                        <td><strong>Name:</strong></td>
                        <td>{selectedPurchase.buyer.name}</td>
                      </tr>
                      <tr>
                        <td><strong>Email:</strong></td>
                        <td>{selectedPurchase.buyer.email}</td>
                      </tr>
                      <tr>
                        <td><strong>Role:</strong></td>
                        <td>
                          <span className="badge bg-success">
                            {selectedPurchase.buyer.role?.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </div>
                </div>
                
                <hr/>
                
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary">Request Details</h6>
                    <p><strong>Status:</strong> 
                      <span className={`badge ${getStatusBadge(selectedPurchase.status)} ms-2`}>
                        {selectedPurchase.status.toUpperCase()}
                      </span>
                    </p>
                    <p><strong>Submitted:</strong> {formatDate(selectedPurchase.timestamp)}</p>
                    {selectedPurchase.statusUpdatedAt && (
                      <p><strong>Last Updated:</strong> {formatDate(selectedPurchase.statusUpdatedAt)}</p>
                    )}
                  </div>
                  <div className="col-md-6">
                    {selectedPurchase.notes && (
                      <>
                        <h6 className="text-primary">Additional Notes</h6>
                        <p className="text-muted">{selectedPurchase.notes}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                  Close
                </button>
                <small className="text-muted">
                  Note: Only property owners can approve/reject purchase requests
                </small>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LightweightAdminDashboard;