// Notification and Purchase Management System
class NotificationSystem {
  constructor() {
    this.purchases = this.loadPurchases();
    this.notifications = this.loadNotifications();
    this.subscribers = new Map();
  }

  // Load data from localStorage
  loadPurchases() {
    const saved = localStorage.getItem('app_purchases');
    return saved ? JSON.parse(saved) : [];
  }

  loadNotifications() {
    const saved = localStorage.getItem('app_notifications');
    return saved ? JSON.parse(saved) : [];
  }

  // Save data to localStorage
  savePurchases() {
    localStorage.setItem('app_purchases', JSON.stringify(this.purchases));
  }

  saveNotifications() {
    localStorage.setItem('app_notifications', JSON.stringify(this.notifications));
  }

  // Subscribe to notifications
  subscribe(role, callback) {
    if (!this.subscribers.has(role)) {
      this.subscribers.set(role, []);
    }
    this.subscribers.get(role).push(callback);
    
    // Return unsubscribe function
    return () => {
      const callbacks = this.subscribers.get(role);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  // Notify subscribers
  notifySubscribers(role, data) {
    const callbacks = this.subscribers.get(role);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  // Create a purchase
  createPurchase(purchaseData) {
    const purchase = {
      id: `purchase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...purchaseData,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };

    this.purchases.unshift(purchase);
    this.savePurchases();

    // Create notifications
    this.createNotifications(purchase);

    return purchase;
  }

  // Create notifications for relevant parties
  createNotifications(purchase) {
    const timestamp = new Date().toISOString();
    
    // Notification for Admin
    const adminNotification = {
      id: `notif_admin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'purchase_request',
      role: 'admin',
      title: '🏠 New Property Purchase Request',
      message: `${purchase.buyer.name} wants to purchase "${purchase.property.title}"`,
      data: purchase,
      timestamp,
      read: false,
      urgent: true
    };

    // Notification for Property Owner
    const ownerNotification = {
      id: `notif_owner_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'purchase_request',
      role: 'owner',
      ownerId: purchase.property.owner_id,
      title: '💰 Purchase Request for Your Property',
      message: `${purchase.buyer.name} wants to purchase your property "${purchase.property.title}"`,
      data: purchase,
      timestamp,
      read: false,
      urgent: true
    };

    this.notifications.unshift(adminNotification, ownerNotification);
    this.saveNotifications();

    // Notify subscribers immediately
    this.notifySubscribers('admin', {
      type: 'new_purchase',
      purchase,
      notification: adminNotification
    });

    this.notifySubscribers('owner', {
      type: 'new_purchase',
      purchase,
      notification: ownerNotification,
      ownerId: purchase.property.owner_id
    });

    this.notifySubscribers('all', {
      type: 'new_purchase',
      purchase
    });
  }

  // Get purchases for a specific role
  getPurchases(role, userId = null) {
    switch (role) {
      case 'admin':
        return this.purchases;
      case 'owner':
        return this.purchases.filter(p => p.property.owner_id === userId);
      case 'user':
        return this.purchases.filter(p => p.buyer.userId === userId);
      default:
        return [];
    }
  }

  // Get notifications for a specific role
  getNotifications(role, userId = null) {
    switch (role) {
      case 'admin':
        return this.notifications.filter(n => n.role === 'admin');
      case 'owner':
        return this.notifications.filter(n => 
          n.role === 'owner' && n.ownerId === userId
        );
      case 'user':
        return this.notifications.filter(n => 
          n.role === 'user' && n.userId === userId
        );
      default:
        return [];
    }
  }

  // Mark notification as read
  markNotificationAsRead(notificationId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.saveNotifications();
      
      // Notify subscribers of the update
      this.notifySubscribers('all', {
        type: 'notification_read',
        notificationId
      });
    }
  }

  // Update purchase status
  updatePurchaseStatus(purchaseId, status, notes = '') {
    const purchase = this.purchases.find(p => p.id === purchaseId);
    if (purchase) {
      purchase.status = status;
      purchase.statusUpdatedAt = new Date().toISOString();
      if (notes) purchase.statusNotes = notes;
      
      this.savePurchases();
      
      // Create status update notification for buyer
      if (status === 'approved' || status === 'rejected') {
        const statusNotification = {
          id: `notif_status_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'purchase_status_update',
          role: 'user',
          userId: purchase.buyer.userId,
          title: status === 'approved' ? '✅ Purchase Approved!' : '❌ Purchase Rejected',
          message: `Your purchase request for "${purchase.property.title}" has been ${status}`,
          data: { purchase, status, notes },
          timestamp: new Date().toISOString(),
          read: false,
          urgent: true
        };

        this.notifications.unshift(statusNotification);
        this.saveNotifications();

        // Notify all subscribers
        this.notifySubscribers('all', {
          type: 'purchase_status_update',
          purchase,
          status,
          notification: statusNotification
        });
      }
    }
  }

  // Get unread notification count
  getUnreadCount(role, userId = null) {
    return this.getNotifications(role, userId).filter(n => !n.read).length;
  }

  // Get recent activity
  getRecentActivity(role, userId = null, limit = 10) {
    const purchases = this.getPurchases(role, userId);
    const notifications = this.getNotifications(role, userId);
    
    const activity = [
      ...purchases.map(p => ({ ...p, type: 'purchase' })),
      ...notifications.map(n => ({ ...n, type: 'notification' }))
    ];

    return activity
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  // Clear old data (optional cleanup)
  clearOldData(days = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    this.purchases = this.purchases.filter(p => 
      new Date(p.timestamp) > cutoff
    );
    
    this.notifications = this.notifications.filter(n => 
      new Date(n.timestamp) > cutoff
    );
    
    this.savePurchases();
    this.saveNotifications();
  }
}

// Create singleton instance
const notificationSystem = new NotificationSystem();

export default notificationSystem;

// Helper functions for components
export const getPurchaseNotifications = (role, userId = null) => {
  return {
    purchases: notificationSystem.getPurchases(role, userId),
    notifications: notificationSystem.getNotifications(role, userId),
    unreadCount: notificationSystem.getUnreadCount(role, userId),
    recentActivity: notificationSystem.getRecentActivity(role, userId)
  };
};

export const createPurchaseRequest = (purchaseData) => {
  return notificationSystem.createPurchase(purchaseData);
};

export const updatePurchaseStatus = (purchaseId, status, notes) => {
  return notificationSystem.updatePurchaseStatus(purchaseId, status, notes);
};

export const markNotificationRead = (notificationId) => {
  return notificationSystem.markNotificationAsRead(notificationId);
};

export const subscribeToNotifications = (role, callback) => {
  return notificationSystem.subscribe(role, callback);
};