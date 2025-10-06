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
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Notifications as NotificationsIcon,
  Home as HomeIcon,
  Person as PersonIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  ShoppingCart as ShoppingCartIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  getPurchaseNotifications,
  subscribeToNotifications,
  markNotificationRead
} from '../utils/notificationSystem';
import { toast } from 'react-hot-toast';

const UserPurchaseDashboard = () => {
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load data and set up real-time updates
  useEffect(() => {
    const loadData = () => {
      const data = getPurchaseNotifications('user', user?.id);
      setNotifications(data.notifications);
      setPurchases(data.purchases);
      setUnreadCount(data.unreadCount);
    };

    loadData();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToNotifications('all', (data) => {
      if (data.type === 'purchase_status_update' && 
          data.notification?.userId === user?.id) {
        const status = data.status;
        toast.success(
          status === 'approved' 
            ? '🎉 Your purchase request was approved!' 
            : '❌ Your purchase request was rejected',
          { duration: 4000 }
        );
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
      <Grid item xs={12} md={4}>
        <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <CardContent sx={{ color: 'white' }}>
            <Typography variant="h6">Total Requests</Typography>
            <Typography variant="h3">{purchases.length}</Typography>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={4}>
        <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
          <CardContent sx={{ color: 'white' }}>
            <Typography variant="h6">Pending</Typography>
            <Typography variant="h3">
              {purchases.filter(p => p.status === 'pending').length}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
          <CardContent sx={{ color: 'white' }}>
            <Typography variant="h6">Approved</Typography>
            <Typography variant="h3">
              {purchases.filter(p => p.status === 'approved').length}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Purchase History */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Your Purchase Requests</Typography>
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
            
            {filteredPurchases.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ShoppingCartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No purchase requests found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Start browsing properties to make your first purchase request!
                </Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => window.location.href = '/listings'}
                >
                  Browse Properties
                </Button>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Property</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date Submitted</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredPurchases.map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell>
                          <Box>
                            <Typography variant="subtitle2">{purchase.property.title}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {purchase.property.address}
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
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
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
        {notifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <NotificationsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No notifications
            </Typography>
            <Typography variant="body2" color="text.secondary">
              You'll receive notifications about the status of your purchase requests.
            </Typography>
          </Box>
        ) : (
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
                    <Avatar sx={{ 
                      bgcolor: notification.type === 'purchase_status_update' && notification.data?.status === 'approved' 
                        ? 'success.main' 
                        : notification.type === 'purchase_status_update' && notification.data?.status === 'rejected'
                        ? 'error.main'
                        : 'primary.main'
                    }}>
                      {notification.type === 'purchase_status_update' 
                        ? getStatusIcon(notification.data?.status)
                        : <HomeIcon />
                      }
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
        )}
      </CardContent>
    </Card>
  );

  const getActiveStep = (status) => {
    switch (status) {
      case 'pending': return 0;
      case 'approved': return 1;
      case 'rejected': return 1;
      default: return 0;
    }
  };

  const renderPurchaseTimeline = (purchase) => (
    <Stepper activeStep={getActiveStep(purchase.status)} orientation="vertical">
      <Step>
        <StepLabel 
          icon={<ShoppingCartIcon />}
          optional={
            <Typography variant="caption">
              {formatDate(purchase.timestamp)}
            </Typography>
          }
        >
          Purchase Request Submitted
        </StepLabel>
        <StepContent>
          <Typography>Your purchase request has been submitted for review by the admin.</Typography>
        </StepContent>
      </Step>
      
      <Step>
        <StepLabel 
          icon={getStatusIcon(purchase.status)}
          optional={
            purchase.statusUpdatedAt && (
              <Typography variant="caption">
                {formatDate(purchase.statusUpdatedAt)}
              </Typography>
            )
          }
          error={purchase.status === 'rejected'}
        >
          Request {purchase.status === 'approved' ? 'Approved' : purchase.status === 'rejected' ? 'Rejected' : 'Under Review'}
        </StepLabel>
        <StepContent>
          <Typography>
            {purchase.status === 'approved' 
              ? 'Congratulations! Your purchase request has been approved.' 
              : purchase.status === 'rejected'
              ? 'Unfortunately, your purchase request has been rejected.'
              : 'Your request is currently under review.'}
          </Typography>
          {purchase.statusNotes && (
            <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
              Note: {purchase.statusNotes}
            </Typography>
          )}
        </StepContent>
      </Step>
    </Stepper>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <PersonIcon sx={{ mr: 2 }} />
        My Dashboard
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
                      Purchase Status
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <Typography><strong>Current Status:</strong></Typography>
                      <Chip
                        icon={getStatusIcon(selectedPurchase.status)}
                        label={selectedPurchase.status.charAt(0).toUpperCase() + selectedPurchase.status.slice(1)}
                        color={getStatusColor(selectedPurchase.status)}
                      />
                    </Box>
                    <Typography><strong>Submitted:</strong> {formatDate(selectedPurchase.timestamp)}</Typography>
                    {selectedPurchase.statusUpdatedAt && (
                      <Typography><strong>Last Updated:</strong> {formatDate(selectedPurchase.statusUpdatedAt)}</Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      Request Timeline
                    </Typography>
                    {renderPurchaseTimeline(selectedPurchase)}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      Your Purchase Details
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography><strong>Payment Method:</strong> {selectedPurchase.purchase.paymentMethod}</Typography>
                        <Typography><strong>Financing Type:</strong> {selectedPurchase.purchase.financingType}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography><strong>Urgency:</strong> {selectedPurchase.purchase.urgency}</Typography>
                      </Grid>
                    </Grid>
                    {selectedPurchase.purchase.additionalNotes && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2">Your Notes:</Typography>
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
    </Box>
  );
};

export default UserPurchaseDashboard;