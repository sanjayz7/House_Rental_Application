import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Badge,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Notifications as NotificationsIcon,
  Home as HomeIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  getPurchaseNotifications,
  updatePurchaseStatus,
  markNotificationRead,
  subscribeToNotifications
} from '../utils/notificationSystem';
import { toast } from 'react-hot-toast';

const AdminPurchaseDashboard = () => {
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [actionDialog, setActionDialog] = useState({ open: false, type: '', purchase: null });
  const [statusNotes, setStatusNotes] = useState('');
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load data and set up real-time updates
  useEffect(() => {
    const loadData = () => {
      const data = getPurchaseNotifications('admin', user?.id);
      setNotifications(data.notifications);
      setPurchases(data.purchases);
      setUnreadCount(data.unreadCount);
    };

    loadData();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToNotifications('admin', (data) => {
      if (data.type === 'new_purchase') {
        toast.success('New purchase request received!', {
          duration: 3000,
          icon: '🏠'
        });
        loadData();
      } else if (data.type === 'notification_read') {
        loadData();
      }
    });

    // Refresh data every 30 seconds
    const interval = setInterval(loadData, 30000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [user?.id]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleViewDetails = (purchase) => {
    setSelectedPurchase(purchase);
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedPurchase(null);
  };

  const handleOpenActionDialog = (type, purchase) => {
    setActionDialog({ open: true, type, purchase });
    setStatusNotes('');
  };

  const handleCloseActionDialog = () => {
    setActionDialog({ open: false, type: '', purchase: null });
    setStatusNotes('');
  };

  const handleStatusUpdate = async () => {
    const { type, purchase } = actionDialog;
    try {
      updatePurchaseStatus(purchase.id, type, statusNotes);
      
      toast.success(`Purchase ${type} successfully!`, {
        icon: type === 'approved' ? '✅' : '❌',
        duration: 3000
      });

      // Refresh data
      const data = getPurchaseNotifications('admin', user?.id);
      setPurchases(data.purchases);
      setNotifications(data.notifications);
      
      handleCloseActionDialog();
    } catch (error) {
      toast.error('Failed to update purchase status');
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markNotificationRead(notification.id);
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'rejected': return 'error';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircleIcon />;
      case 'rejected': return <CancelIcon />;
      case 'pending': return <PendingIcon />;
      default: return <PendingIcon />;
    }
  };

  const filteredPurchases = purchases.filter(purchase => {
    if (filter === 'all') return true;
    return purchase.status === filter;
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderDashboardOverview = () => (
    <Grid container spacing={3}>
      {/* Statistics Cards */}
      <Grid item xs={12} md={3}>
        <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <CardContent sx={{ color: 'white' }}>
            <Typography variant="h6">Total Requests</Typography>
            <Typography variant="h3">{purchases.length}</Typography>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={3}>
        <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
          <CardContent sx={{ color: 'white' }}>
            <Typography variant="h6">Pending</Typography>
            <Typography variant="h3">
              {purchases.filter(p => p.status === 'pending').length}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
          <CardContent sx={{ color: 'white' }}>
            <Typography variant="h6">Approved</Typography>
            <Typography variant="h3">
              {purchases.filter(p => p.status === 'approved').length}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
          <CardContent sx={{ color: 'white' }}>
            <Typography variant="h6">Unread</Typography>
            <Typography variant="h3">{unreadCount}</Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Activity */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Recent Purchase Requests</Typography>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Filter</InputLabel>
                <Select
                  value={filter}
                  label="Filter"
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Property</TableCell>
                    <TableCell>Buyer</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPurchases.slice(0, 10).map((purchase) => (
                    <TableRow key={purchase.id}>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2">{purchase.property.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {purchase.property.address}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2">{purchase.buyer.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {purchase.buyer.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{formatCurrency(purchase.property.price)}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(purchase.status)}
                          label={purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
                          color={getStatusColor(purchase.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{formatDate(purchase.timestamp)}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          onClick={() => handleViewDetails(purchase)}
                        >
                          View
                        </Button>
                        {purchase.status === 'pending' && (
                          <>
                            <Button
                              size="small"
                              color="success"
                              onClick={() => handleOpenActionDialog('approved', purchase)}
                              sx={{ ml: 1 }}
                            >
                              Approve
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              onClick={() => handleOpenActionDialog('rejected', purchase)}
                              sx={{ ml: 1 }}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderNotifications = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Notifications ({unreadCount} unread)
        </Typography>
        <List>
          {notifications.map((notification) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ListItem
                button
                onClick={() => handleNotificationClick(notification)}
                sx={{
                  mb: 1,
                  borderRadius: 1,
                  border: notification.read ? 'none' : '2px solid',
                  borderColor: 'primary.main',
                  backgroundColor: notification.read ? 'transparent' : 'action.hover'
                }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: notification.urgent ? 'error.main' : 'primary.main' }}>
                    <HomeIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1">{notification.title}</Typography>
                      {!notification.read && (
                        <Badge color="primary" variant="dot" />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2">{notification.message}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(notification.timestamp)}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            </motion.div>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <DashboardIcon sx={{ mr: 2 }} />
        Admin Purchase Dashboard
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab icon={<DashboardIcon />} label="Dashboard" />
          <Tab
            icon={
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            }
            label="Notifications"
          />
        </Tabs>
      </Paper>

      {tabValue === 0 && renderDashboardOverview()}
      {tabValue === 1 && renderNotifications()}

      {/* Purchase Details Dialog */}
      <Dialog open={detailsOpen} onClose={handleCloseDetails} maxWidth="md" fullWidth>
        <DialogTitle>Purchase Request Details</DialogTitle>
        <DialogContent>
          {selectedPurchase && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      Property Information
                    </Typography>
                    <Typography><strong>Title:</strong> {selectedPurchase.property.title}</Typography>
                    <Typography><strong>Address:</strong> {selectedPurchase.property.address}</Typography>
                    <Typography><strong>Price:</strong> {formatCurrency(selectedPurchase.property.price)}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      Buyer Information
                    </Typography>
                    <Typography><strong>Name:</strong> {selectedPurchase.buyer.name}</Typography>
                    <Typography><strong>Email:</strong> {selectedPurchase.buyer.email}</Typography>
                    <Typography><strong>Phone:</strong> {selectedPurchase.buyer.phone}</Typography>
                    <Typography><strong>Address:</strong> {selectedPurchase.buyer.address}</Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      Purchase Details
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography><strong>Payment Method:</strong> {selectedPurchase.purchase.paymentMethod}</Typography>
                        <Typography><strong>Financing Type:</strong> {selectedPurchase.purchase.financingType}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography><strong>Status:</strong> 
                          <Chip
                            label={selectedPurchase.status}
                            color={getStatusColor(selectedPurchase.status)}
                            size="small"
                            sx={{ ml: 1 }}
                          />
                        </Typography>
                        <Typography><strong>Submitted:</strong> {formatDate(selectedPurchase.timestamp)}</Typography>
                      </Grid>
                    </Grid>
                    {selectedPurchase.purchase.additionalNotes && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2">Additional Notes:</Typography>
                        <Typography variant="body2">{selectedPurchase.purchase.additionalNotes}</Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetails}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={actionDialog.open} onClose={handleCloseActionDialog}>
        <DialogTitle>
          {actionDialog.type === 'approved' ? 'Approve Purchase Request' : 'Reject Purchase Request'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Notes (optional)"
            value={statusNotes}
            onChange={(e) => setStatusNotes(e.target.value)}
            placeholder="Add any notes about this decision..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseActionDialog}>Cancel</Button>
          <Button
            onClick={handleStatusUpdate}
            color={actionDialog.type === 'approved' ? 'success' : 'error'}
            variant="contained"
          >
            {actionDialog.type === 'approved' ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminPurchaseDashboard;