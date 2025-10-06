import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LightweightOwnerDashboard = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('requests');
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
    
    // Get current owner identifier - convert to number for consistent comparison
    const currentOwnerId = Number(user?.userId || user?.id);
    
    // Debug: Log user info and current data
    console.log('🔍 Owner Dashboard Debug:');
    console.log('Current Owner ID:', currentOwnerId);
    console.log('User object:', user);
    console.log('All purchases:', savedPurchases);
    console.log('All notifications:', savedNotifications);
    
    // Filter purchases for current owner's properties
    const ownerPurchases = savedPurchases.filter(purchase => {
      const propertyOwnerId = Number(purchase.property.owner_id);
      return propertyOwnerId === currentOwnerId;
    });
    
    // Filter notifications for current owner only
    const ownerNotifications = savedNotifications.filter(notification => {
      const targetOwnerId = Number(notification.targetOwnerId);
      const ownerId = Number(notification.ownerId);
      
      return targetOwnerId === currentOwnerId ||
        (notification.type === 'owner_action' && ownerId === currentOwnerId) ||
        (notification.type === 'purchase_request' && targetOwnerId === currentOwnerId);
    });
    
    setPurchases(ownerPurchases);
    setNotifications(ownerNotifications);
  };

  const updatePurchaseStatus = (purchaseId, status) => {
    setLoading(true);
    
    // Get all purchases from localStorage
    const allPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    const updatedPurchases = allPurchases.map(purchase => 
      purchase.id === purchaseId 
        ? { ...purchase, status, statusUpdatedAt: new Date().toISOString() }
        : purchase
    );
    
    // Save back to localStorage
    localStorage.setItem('purchases', JSON.stringify(updatedPurchases));
    
    // Get current owner identifier - convert to number for consistent comparison
    const currentOwnerId = Number(user?.userId || user?.id);
    
    // Update local state with owner's purchases only
    const ownerPurchases = updatedPurchases.filter(purchase => {
      const propertyOwnerId = Number(purchase.property.owner_id);
      return propertyOwnerId === currentOwnerId;
    });
    setPurchases(ownerPurchases);
    
    // Create status notification for owner
    const purchase = allPurchases.find(p => p.id === purchaseId);
    const ownerStatusNotification = {
      id: `owner_status_${Date.now()}`,
      title: status === 'approved' ? '✅ Request Approved!' : '❌ Request Rejected',
      message: `You have ${status} the rental request for "${purchase?.property.title}"`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'owner_action',
      targetOwnerId: currentOwnerId,
      ownerId: currentOwnerId,
      purchaseId: purchaseId
    };
    
    // Create notification for the user who made the request
    const userStatusNotification = {
      id: `user_status_${Date.now()}`,
      title: status === 'approved' ? '🎉 Request Approved!' : '😔 Request Rejected',
      message: `Your rental request for "${purchase?.property.title}" has been ${status}`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'request_status',
      targetUserId: purchase?.buyer.userId,
      purchaseId: purchaseId,
      propertyId: purchase?.property.id
    };

    // Get all notifications and add both new ones
    const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    const updatedAllNotifications = [ownerStatusNotification, userStatusNotification, ...allNotifications];
    localStorage.setItem('notifications', JSON.stringify(updatedAllNotifications));
    
    // Update local state with filtered notifications for this owner
    const ownerNotifications = updatedAllNotifications.filter(notification => {
      const targetOwnerId = Number(notification.targetOwnerId);
      const ownerId = Number(notification.ownerId);
      
      return targetOwnerId === currentOwnerId ||
        (notification.type === 'owner_action' && ownerId === currentOwnerId) ||
        (notification.type === 'purchase_request' && targetOwnerId === currentOwnerId);
    });
    setNotifications(ownerNotifications);
    
    toast.success(`Purchase request ${status} successfully!`);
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
      rejected: purchases.filter(p => p.status === 'rejected').length
    };
  };

  const stats = getStats();

  if (user?.role !== 'owner') {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">Access denied. Owner privileges required.</div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h2 className="text-primary">
            <i className="bi bi-building me-2"></i>
            Owner Dashboard
          </h2>
          <p className="text-muted">Manage purchase requests for your properties</p>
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
                <i className="bi bi-house-heart" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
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
                  <small>Pending Review</small>
                </div>
                <i className="bi bi-hourglass-split" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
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
                <i className="bi bi-check-circle-fill" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card bg-danger text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h3 className="mb-0">{stats.rejected}</h3>
                  <small>Rejected</small>
                </div>
                <i className="bi bi-x-circle-fill" style={{ fontSize: '2rem', opacity: 0.7 }}></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
  <li className="nav-item">
    <button 
      className={`nav-link text-primary ${activeTab === 'requests' ? 'active' : ''}`}
      onClick={() => setActiveTab('requests')}
    >
      <i className="bi bi-house-check me-1 text-primary"></i>
      <span className="text-primary">Purchase Requests ({purchases.length})</span>
      {stats.pending > 0 && (
        <span className="badge bg-warning text-dark ms-2">{stats.pending}</span>
      )}
    </button>
  </li>
  <li className="nav-item">
    <button 
      className={`nav-link text-primary ${activeTab === 'properties' ? 'active' : ''}`}
      onClick={() => setActiveTab('properties')}
    >
      <i className="bi bi-building me-1 text-primary"></i>
      <span className="text-primary">My Properties</span>
    </button>
  </li>
</ul>


      {/* Purchase Requests Tab */}
      {activeTab === 'requests' && (
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <div>
              <h5 className="mb-0">Purchase Requests</h5>
              <small className="text-muted">Review and manage requests for your properties</small>
            </div>
            {stats.pending > 0 && (
              <span className="badge bg-warning text-dark fs-6">
                {stats.pending} pending review
              </span>
            )}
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
                <i className="bi bi-house-x" style={{ fontSize: '3rem' }}></i>
                <h4 className="mt-3">No purchase requests yet</h4>
                <p>Purchase requests for your properties will appear here</p>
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
                      <tr key={purchase.id} className={purchase.status === 'pending' ? 'table-warning' : ''}>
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
                          <small className="text-muted">
                            <i className="bi bi-envelope me-1"></i>
                            {purchase.buyer.email}
                          </small>
                        </td>
                        <td className="text-success fw-bold">
                          ₹{purchase.property.price?.toLocaleString()}/month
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
                          <div className="btn-group" role="group">
                            <button 
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => setSelectedPurchase(purchase)}
                              data-bs-toggle="modal" 
                              data-bs-target="#purchaseModal"
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            {purchase.status === 'pending' && (
                              <>
                                <button 
                                  className="btn btn-success btn-sm"
                                  onClick={() => updatePurchaseStatus(purchase.id, 'approved')}
                                  disabled={loading}
                                >
                                  <i className="bi bi-check-lg"></i>
                                </button>
                                <button 
                                  className="btn btn-danger btn-sm"
                                  onClick={() => updatePurchaseStatus(purchase.id, 'rejected')}
                                  disabled={loading}
                                >
                                  <i className="bi bi-x-lg"></i>
                                </button>
                              </>
                            )}
                          </div>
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

      {/* My Properties Tab */}
      {activeTab === 'properties' && (
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">My Properties</h5>
            <small className="text-muted">Properties you have listed for rent</small>
          </div>
          <div className="card-body">
            <div className="text-center py-5 text-muted">
              <i className="bi bi-building-add" style={{ fontSize: '3rem' }}></i>
              <h4 className="mt-3">Property Management Coming Soon</h4>
              <p>This section will show your listed properties and their details</p>
              <a href="/owner-add-listing" className="btn btn-primary">
                <i className="bi bi-plus-circle me-1"></i>
                Add New Property
              </a>
            </div>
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
                    <table className="table table-sm table-borderless">
                      <tbody>
                        <tr>
                          <td><strong>Title:</strong></td>
                          <td>{selectedPurchase.property.title}</td>
                        </tr>
                        <tr>
                          <td><strong>Address:</strong></td>
                          <td>{selectedPurchase.property.address}</td>
                        </tr>
                        <tr>
                          <td><strong>Rent:</strong></td>
                          <td className="text-success fw-bold">₹{selectedPurchase.property.price?.toLocaleString()}/month</td>
                        </tr>
                        <tr>
                          <td><strong>Area:</strong></td>
                          <td>{selectedPurchase.property.area}</td>
                        </tr>
                        <tr>
                          <td><strong>Type:</strong></td>
                          <td>{selectedPurchase.property.bedrooms} BHK, {selectedPurchase.property.bathrooms} Bath</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-primary">Buyer Information</h6>
                    <table className="table table-sm table-borderless">
                      <tbody>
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
                        <tr>
                          <td><strong>User ID:</strong></td>
                          <td className="text-muted small">{selectedPurchase.buyer.userId}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <hr/>
                
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary">Request Status</h6>
                    <p><strong>Current Status:</strong> 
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
                        <h6 className="text-primary">Buyer's Message</h6>
                        <div className="bg-light p-3 rounded">
                          <p className="mb-0 text-muted">{selectedPurchase.notes}</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                  Close
                </button>
                {selectedPurchase.status === 'pending' && (
                  <div className="btn-group">
                    <button 
                      className="btn btn-success"
                      onClick={() => updatePurchaseStatus(selectedPurchase.id, 'approved')}
                      disabled={loading}
                    >
                      <i className="bi bi-check-lg me-1"></i>
                      Approve Request
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => updatePurchaseStatus(selectedPurchase.id, 'rejected')}
                      disabled={loading}
                    >
                      <i className="bi bi-x-lg me-1"></i>
                      Reject Request
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LightweightOwnerDashboard;