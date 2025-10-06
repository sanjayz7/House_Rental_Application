import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LightweightUserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'user',
    status: 'active'
  });

  // Sample users data
  const SAMPLE_USERS = [
    {
      id: 181,
      name: "Test User",
      email: "test@test.com",
      role: "user",
      status: "active",
      joinDate: "2025-01-16",
      lastLogin: "2025-01-17"
    },
    {
      id: 182,
      name: "Test Owner",
      email: "owner@test.com", 
      role: "owner",
      status: "active",
      joinDate: "2025-01-16",
      lastLogin: "2025-01-17"
    },
    {
      id: 183,
      name: "Test Admin",
      email: "admin@test.com",
      role: "admin", 
      status: "active",
      joinDate: "2025-01-16",
      lastLogin: "2025-01-17"
    },
    {
      id: 184,
      name: "Sanjay K",
      email: "sanjay@test.com",
      role: "admin",
      status: "active", 
      joinDate: "2025-01-15",
      lastLogin: "2025-01-17"
    }
  ];

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setUsers(SAMPLE_USERS);
      setLoading(false);
    }, 500);
  };

  const handleStatusToggle = (userId) => {
    const updatedUsers = users.map(u => 
      u.id === userId 
        ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
        : u
    );
    setUsers(updatedUsers);
    toast.success('User status updated successfully');
  };

  const handleRoleChange = (userId, newRole) => {
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, role: newRole } : u
    );
    setUsers(updatedUsers);
    toast.success('User role updated successfully');
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    
    if (!newUser.name || !newUser.email) {
      toast.error('Name and email are required');
      return;
    }

    const userToAdd = {
      ...newUser,
      id: Date.now(),
      joinDate: new Date().toISOString().split('T')[0],
      lastLogin: 'Never'
    };

    setUsers([...users, userToAdd]);
    setNewUser({ name: '', email: '', role: 'user', status: 'active' });
    setShowAddUser(false);
    toast.success('User added successfully');
  };

  const handleDeleteUser = (userId) => {
    if (userId === user?.userId) {
      toast.error('You cannot delete your own account');
      return;
    }
    
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    toast.success('User deleted successfully');
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'bg-danger',
      owner: 'bg-info', 
      user: 'bg-success'
    };
    return colors[role] || 'bg-secondary';
  };

  const getStatusColor = (status) => {
    return status === 'active' ? 'bg-success' : 'bg-warning text-dark';
  };

  const formatDate = (dateString) => {
    if (dateString === 'Never') return dateString;
    return new Date(dateString).toLocaleDateString();
  };

  const getStats = () => {
    return {
      total: users.length,
      active: users.filter(u => u.status === 'active').length,
      suspended: users.filter(u => u.status === 'suspended').length,
      admins: users.filter(u => u.role === 'admin').length,
      owners: users.filter(u => u.role === 'owner').length,
      regularUsers: users.filter(u => u.role === 'user').length
    };
  };

  if (user?.role !== 'admin') {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">Access denied. Admin privileges required.</div>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h2 className="text-primary">
            <i className="bi bi-people me-2"></i>
            User Management
          </h2>
          <p className="text-muted">Manage system users and their permissions</p>
        </div>
      </div>
      
      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-2 mb-3">
          <div className="card bg-primary text-white">
            <div className="card-body text-center">
              <h4 className="mb-0">{stats.total}</h4>
              <small>Total Users</small>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card bg-success text-white">
            <div className="card-body text-center">
              <h4 className="mb-0">{stats.active}</h4>
              <small>Active</small>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card bg-warning text-dark">
            <div className="card-body text-center">
              <h4 className="mb-0">{stats.suspended}</h4>
              <small>Suspended</small>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card bg-danger text-white">
            <div className="card-body text-center">
              <h4 className="mb-0">{stats.admins}</h4>
              <small>Admins</small>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card bg-info text-white">
            <div className="card-body text-center">
              <h4 className="mb-0">{stats.owners}</h4>
              <small>Owners</small>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card bg-secondary text-white">
            <div className="card-body text-center">
              <h4 className="mb-0">{stats.regularUsers}</h4>
              <small>Users</small>
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="row mb-3">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <h5>System Users</h5>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddUser(true)}
              data-bs-toggle="modal"
              data-bs-target="#addUserModal"
            >
              <i className="bi bi-person-plus me-1"></i>
              Add User
            </button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Join Date</th>
                    <th>Last Login</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div>
                          <strong>{u.name}</strong>
                          <br/>
                          <small className="text-muted">{u.email}</small>
                        </div>
                      </td>
                      <td>
                        <select 
                          className={`form-select form-select-sm badge ${getRoleColor(u.role)} text-white border-0`}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          disabled={u.id === user?.userId}
                        >
                          <option value="user">USER</option>
                          <option value="owner">OWNER</option>
                          <option value="admin">ADMIN</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${getStatusColor(u.status)}`}>
                          {u.status.toUpperCase()}
                        </span>
                      </td>
                      <td>{formatDate(u.joinDate)}</td>
                      <td>{formatDate(u.lastLogin)}</td>
                      <td>
                        <div className="btn-group" role="group">
                          <button 
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setSelectedUser(u)}
                            data-bs-toggle="modal"
                            data-bs-target="#userDetailsModal"
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                          <button 
                            className={`btn btn-sm ${u.status === 'active' ? 'btn-warning' : 'btn-success'}`}
                            onClick={() => handleStatusToggle(u.id)}
                            disabled={u.id === user?.userId}
                            title={u.status === 'active' ? 'Suspend User' : 'Activate User'}
                          >
                            <i className={`bi ${u.status === 'active' ? 'bi-pause' : 'bi-play'}`}></i>
                          </button>
                          <button 
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteUser(u.id)}
                            disabled={u.id === user?.userId}
                            title="Delete User"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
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

      {/* Add User Modal */}
      <div className="modal fade" id="addUserModal" tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Add New User</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form onSubmit={handleAddUser}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" 
                    className="form-control"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select 
                    className="form-select"
                    value={newUser.role}
                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  >
                    <option value="user">User</option>
                    <option value="owner">Owner</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select 
                    className="form-select"
                    value={newUser.status}
                    onChange={(e) => setNewUser({...newUser, status: e.target.value})}
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add User
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="modal fade" id="userDetailsModal" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">User Details</h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <table className="table table-borderless">
                  <tbody>
                    <tr>
                      <td><strong>ID:</strong></td>
                      <td>{selectedUser.id}</td>
                    </tr>
                    <tr>
                      <td><strong>Name:</strong></td>
                      <td>{selectedUser.name}</td>
                    </tr>
                    <tr>
                      <td><strong>Email:</strong></td>
                      <td>{selectedUser.email}</td>
                    </tr>
                    <tr>
                      <td><strong>Role:</strong></td>
                      <td>
                        <span className={`badge ${getRoleColor(selectedUser.role)}`}>
                          {selectedUser.role.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Status:</strong></td>
                      <td>
                        <span className={`badge ${getStatusColor(selectedUser.status)}`}>
                          {selectedUser.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Join Date:</strong></td>
                      <td>{formatDate(selectedUser.joinDate)}</td>
                    </tr>
                    <tr>
                      <td><strong>Last Login:</strong></td>
                      <td>{formatDate(selectedUser.lastLogin)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LightweightUserManagement;