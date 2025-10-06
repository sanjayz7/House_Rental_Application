import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LightweightNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Check for unread notifications
  useEffect(() => {
    if (user) {
      const checkNotifications = () => {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const currentUserId = Number(user.userId || user.id);
        
        let userNotifications = [];
        if (user.role === 'owner') {
          userNotifications = notifications.filter(notification => {
            const targetOwnerId = Number(notification.targetOwnerId);
            const ownerId = Number(notification.ownerId);
            
            return targetOwnerId === currentUserId ||
              (notification.type === 'owner_action' && ownerId === currentUserId) ||
              (notification.type === 'purchase_request' && targetOwnerId === currentUserId);
          });
        } else if (user.role === 'user') {
          userNotifications = notifications.filter(notification => {
            const targetUserId = Number(notification.targetUserId);
            
            return targetUserId === currentUserId ||
              (notification.type === 'request_sent' && targetUserId === currentUserId) ||
              (notification.type === 'request_status' && targetUserId === currentUserId);
          });
        }
        
        const unread = userNotifications.filter(n => !n.read).length;
        setUnreadCount(unread);
      };
      
      checkNotifications();
      const interval = setInterval(checkNotifications, 10000); // Check every 10 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-danger';
      case 'owner': return 'bg-info';
      case 'user': return 'bg-success';
      default: return 'bg-secondary';
    }
  };

  const getDashboardRoute = (role) => {
    switch (role) {
      case 'admin': return '/admin-dashboard';
      case 'owner': return '/owner-dashboard';
      case 'user': return '/user-dashboard';
      default: return '/';
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-house-door-fill me-2"></i>
          Home Rental
        </Link>

        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                <i className="bi bi-house me-1"></i>Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/listings">
                <i className="bi bi-search me-1"></i>Browse Properties
              </Link>
            </li>
            
            {/* Role-based navigation */}
            {user && user.role === 'user' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/favorites">
                    <i className="bi bi-heart me-1"></i>My Favorites
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link position-relative" to="/user-dashboard">
                    <i className="bi bi-person-check me-1"></i>My Requests
                    {unreadCount > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </Link>
                </li>
              </>
            )}
            
            {user && user.role === 'owner' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/owner-add-listing">
                    <i className="bi bi-plus-circle me-1"></i>Add Property
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link position-relative" to="/owner-dashboard">
                    <i className="bi bi-building me-1"></i>Manage Requests
                    {unreadCount > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </Link>
                </li>
              </>
            )}
            
            {user && user.role === 'admin' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin-dashboard">
                    <i className="bi bi-speedometer2 me-1"></i>Admin Panel
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin/users">
                    <i className="bi bi-people me-1"></i>Manage Users
                  </Link>
                </li>
              </>
            )}
          </ul>

          <ul className="navbar-nav">
            {user ? (
              <>
                <li className="nav-item dropdown">
                  <a 
                    className="nav-link dropdown-toggle d-flex align-items-center" 
                    href="#" 
                    role="button" 
                    data-bs-toggle="dropdown"
                  >
                    <span className={`badge ${getRoleColor(user.role)} me-2`}>
                      {user.role?.toUpperCase()}
                    </span>
                    <i className="bi bi-person-circle me-1"></i>
                    {user.name || user.email?.split('@')[0]}
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item position-relative" to={getDashboardRoute(user.role)}>
                        <i className="bi bi-speedometer2 me-2"></i>Dashboard
                        {unreadCount > 0 && (
                          <span className="badge bg-danger ms-2">
                            {unreadCount > 99 ? '99+' : unreadCount}
                          </span>
                        )}
                      </Link>
                    </li>
                    {user.role === 'user' && (
                      <li>
                        <Link className="dropdown-item" to="/favorites">
                          <i className="bi bi-heart me-2"></i>Favorites
                        </Link>
                      </li>
                    )}
                    {user.role === 'owner' && (
                      <li>
                        <Link className="dropdown-item" to="/owner/listings">
                          <i className="bi bi-building me-2"></i>My Listings
                        </Link>
                      </li>
                    )}
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2"></i>Logout
                      </button>
                    </li>
                  </ul>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-light btn-sm ms-2" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-1"></i>Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    <i className="bi bi-box-arrow-in-right me-1"></i>Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/register">
                    <i className="bi bi-person-plus me-1"></i>Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default LightweightNavbar;