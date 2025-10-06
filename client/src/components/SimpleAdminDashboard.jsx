import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const SimpleAdminDashboard = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('purchases');
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  useEffect(() => {
    loadData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    const savedPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    const savedNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    setPurchases(savedPurchases);
    setNotifications(savedNotifications);
  };

  const updatePurchaseStatus = (purchaseId, status, notes = '') => {
    const updatedPurchases = purchases.map(purchase => 
      purchase.id === purchaseId 
        ? { ...purchase, status, statusNotes: notes, statusUpdatedAt: new Date().toISOString() }
        : purchase
    );
    
    setPurchases(updatedPurchases);
    localStorage.setItem('purchases', JSON.stringify(updatedPurchases));
    
    // Create status notification
    const purchase = purchases.find(p => p.id === purchaseId);
    const statusNotification = {
      id: `status_notif_${Date.now()}`,
      title: status === 'approved' ? '✅ Purchase Approved!' : '❌ Purchase Rejected',
      message: `Purchase request for "${purchase.property.title}" has been ${status}`,
      timestamp: new Date().toISOString(),
      read: false,
      purchaseId,
      type: 'status_update'
    };

    const updatedNotifications = [statusNotification, ...notifications];
    setNotifications(updatedNotifications);
    localStorage.setItem('notifications', JSON.stringify(updatedNotifications));
    
    toast.success(`Purchase ${status} successfully!`);
    setSelectedPurchase(null);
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

  if (user?.role !== 'admin') {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">Access denied. Admin privileges required.</div>
      </div>
    );
  }

  return (
    <div className="container-fluid mt-4">
      <h2 className="mb-4">Admin Dashboard</h2>
      
      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <h4>{stats.total}</h4>
              <p className="mb-0">Total Requests</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <h4>{stats.pending}</h4>
              <p className="mb-0">Pending</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <h4>{stats.approved}</h4>
              <p className="mb-0">Approved</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <h4>{stats.unread}</h4>
              <p className="mb-0">Unread Notifications</p>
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
            Purchase Requests ({purchases.length})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            Notifications ({stats.unread} unread)
          </button>
        </li>
      </ul>

      {/* Purchase Requests Tab */}
      {activeTab === 'purchases' && (
        <div className="card">
          <div className="card-header">
            <h5>Purchase Requests</h5>
          </div>
          <div className="card-body">
            {purchases.length === 0 ? (
              <p className="text-muted">No purchase requests found.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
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
                          <strong>{purchase.property.title}</strong><br/>
                          <small className="text-muted">{purchase.property.address}</small>
                        </td>
                        <td>
                          <strong>{purchase.buyer.name}</strong><br/>
                          <small className="text-muted">{purchase.buyer.email}</small>
                        </td>
                        <td>₹{purchase.property.price?.toLocaleString()}</td>
                        <td>
                          <span className={`badge ${getStatusBadge(purchase.status)}`}>
                            {purchase.status.toUpperCase()}
                          </span>
                        </td>
                        <td>{formatDate(purchase.timestamp)}</td>
                        <td>
                          <button 
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => setSelectedPurchase(purchase)}
                          >
                            View
                          </button>
                          {purchase.status === 'pending' && (
                            <>
                              <button 
                                className="btn btn-sm btn-success me-2"
                                onClick={() => updatePurchaseStatus(purchase.id, 'approved')}
                              >
                                Approve
                              </button>
                              <button 
                                className="btn btn-sm btn-danger"
                                onClick={() => updatePurchaseStatus(purchase.id, 'rejected')}
                              >
                                Reject
                              </button>
                            </>
                          )}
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
            <h5>Notifications</h5>
          </div>
          <div className="card-body">
            {notifications.length === 0 ? (
              <p className="text-muted">No notifications found.</p>
            ) : (
              <div className="list-group">
                {notifications.map(notification => (
                  <div 
                    key={notification.id} 
                    className={`list-group-item ${!notification.read ? 'list-group-item-primary' : ''}`}
                  >
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1">{notification.title}</h6>
                      <small>{formatDate(notification.timestamp)}</small>
                    </div>
                    <p className="mb-1">{notification.message}</p>
                    {!notification.read && (
                      <span className="badge bg-primary">New</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Purchase Details Modal */}
      {selectedPurchase && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Purchase Request Details</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedPurchase(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6>Property Information</h6>
                    <p><strong>Title:</strong> {selectedPurchase.property.title}</p>
                    <p><strong>Address:</strong> {selectedPurchase.property.address}</p>
                    <p><strong>Price:</strong> ₹{selectedPurchase.property.price?.toLocaleString()}</p>
                  </div>
                  <div className="col-md-6">
                    <h6>Buyer Information</h6>
                    <p><strong>Name:</strong> {selectedPurchase.buyer.name}</p>
                    <p><strong>Email:</strong> {selectedPurchase.buyer.email}</p>
                    <p><strong>Phone:</strong> {selectedPurchase.buyer.phone}</p>
                  </div>
                </div>
                <hr/>
                <div className="row">
                  <div className="col-md-6">
                    <p><strong>Payment Method:</strong> {selectedPurchase.paymentMethod}</p>
                    <p><strong>Status:</strong> 
                      <span className={`badge ${getStatusBadge(selectedPurchase.status)} ms-2`}>
                        {selectedPurchase.status.toUpperCase()}
                      </span>
                    </p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Submitted:</strong> {formatDate(selectedPurchase.timestamp)}</p>
                    {selectedPurchase.statusUpdatedAt && (
                      <p><strong>Last Updated:</strong> {formatDate(selectedPurchase.statusUpdatedAt)}</p>
                    )}
                  </div>
                </div>
                {selectedPurchase.notes && (
                  <>
                    <h6>Additional Notes</h6>
                    <p>{selectedPurchase.notes}</p>
                  </>
                )}
                {selectedPurchase.statusNotes && (
                  <>
                    <h6>Status Notes</h6>
                    <p>{selectedPurchase.statusNotes}</p>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedPurchase(null)}>
                  Close
                </button>
                {selectedPurchase.status === 'pending' && (
                  <>
                    <button 
                      className="btn btn-success"
                      onClick={() => updatePurchaseStatus(selectedPurchase.id, 'approved')}
                    >
                      Approve
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => updatePurchaseStatus(selectedPurchase.id, 'rejected')}
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleAdminDashboard;