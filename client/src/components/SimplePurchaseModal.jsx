import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const SimplePurchaseModal = ({ show, onClose, property }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    buyerName: user?.name || '',
    buyerEmail: user?.email || '',
    buyerPhone: '',
    paymentMethod: 'cash',
    notes: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.buyerName || !formData.buyerEmail || !formData.buyerPhone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    try {
      // Create purchase request with proper owner targeting
      const purchaseData = {
        id: `purchase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        property: {
          id: property.id,
          title: property.title,
          price: property.price,
          address: property.address,
          owner_id: property.owner_id // Include owner_id for routing
        },
        buyer: {
          userId: user?.userId || user?.id,
          name: formData.buyerName,
          email: formData.buyerEmail,
          phone: formData.buyerPhone,
          role: user?.role
        },
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        timestamp: new Date().toISOString(),
        status: 'pending'
      };

      // Save to localStorage for demo
      const existingPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
      existingPurchases.unshift(purchaseData);
      localStorage.setItem('purchases', JSON.stringify(existingPurchases));

      // Create notification specifically for the property owner
      const ownerNotification = {
        id: `owner_notif_${Date.now()}`,
        title: '🏠 New Rental Request',
        message: `${formData.buyerName} wants to rent your property "${property.title}"`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'purchase_request',
        purchaseId: purchaseData.id,
        targetOwnerId: property.owner_id, // Target specific owner
        fromUserId: user?.userId || user?.id,
        propertyId: property.id
      };
      
      // Create confirmation notification for the user
      const userNotification = {
        id: `user_notif_${Date.now()}`,
        title: '✅ Request Submitted',
        message: `Your rental request for "${property.title}" has been sent to the owner`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'request_sent',
        purchaseId: purchaseData.id,
        targetUserId: user?.userId || user?.id,
        propertyId: property.id
      };

      const existingNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
      existingNotifications.unshift(ownerNotification);
      existingNotifications.unshift(userNotification);
      localStorage.setItem('notifications', JSON.stringify(existingNotifications));

      toast.success('🎉 Purchase request submitted successfully!');
      
      setTimeout(() => {
        onClose();
        setFormData({
          buyerName: user?.name || '',
          buyerEmail: user?.email || '',
          buyerPhone: '',
          paymentMethod: 'cash',
          notes: ''
        });
      }, 1500);

    } catch (error) {
      toast.error('Failed to submit purchase request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Purchase Property</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {property && (
                <div className="card mb-3">
                  <div className="card-body">
                    <h6 className="card-title">{property.title}</h6>
                    <p className="card-text text-muted">{property.address}</p>
                    <h5 className="text-success">₹{property.price?.toLocaleString()}</h5>
                  </div>
                </div>
              )}

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="buyerName"
                      value={formData.buyerName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      name="buyerEmail"
                      value={formData.buyerEmail}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Phone Number *</label>
                    <input
                      type="tel"
                      className="form-control"
                      name="buyerPhone"
                      value={formData.buyerPhone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Payment Method</label>
                    <select
                      className="form-select"
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleChange}
                    >
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="loan">Home Loan</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Additional Notes</label>
                <textarea
                  className="form-control"
                  rows="3"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any additional information..."
                ></textarea>
              </div>
            </div>
            
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Submitting...
                  </>
                ) : (
                  'Submit Purchase Request'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SimplePurchaseModal;