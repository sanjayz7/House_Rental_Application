import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Box,
  Container,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  useTheme,
  alpha,
  useMediaQuery,
} from '@mui/material';
import {
  Home,
  Search,
  Favorite,
  Dashboard,
  Login,
  PersonAdd,
  Menu as MenuIcon,
  Close,
  Add,
  AdminPanelSettings,
  Person,
  Business,
  Logout,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const EnhancedNavbar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleUserMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleUserMenuClose();
    navigate('/');
  };

  const toggleMobileDrawer = () => {
    setMobileDrawerOpen(!mobileDrawerOpen);
  };

  const isActivePage = (path) => {
    return location.pathname === path;
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'owner':
        return 'warning';
      case 'user':
        return 'info';
      default:
        return 'default';
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <AdminPanelSettings />;
      case 'owner':
        return <Business />;
      case 'user':
        return <Person />;
      default:
        return <Person />;
    }
  };

  const navigationItems = [
    { label: 'Home', path: '/', icon: <Home />, show: true },
    { label: 'Browse Listings', path: '/listings', icon: <Search />, show: true },
    { label: 'Favorites', path: '/favorites', icon: <Favorite />, show: true },
    { 
      label: 'User Dashboard', 
      path: '/user-dashboard', 
      icon: <Dashboard />, 
      show: user?.role === 'user' 
    },
    { 
      label: 'Owner Dashboard', 
      path: '/owner-dashboard', 
      icon: <Dashboard />, 
      show: user?.role === 'owner' 
    },
    { 
      label: 'Admin Dashboard', 
      path: '/admin-dashboard', 
      icon: <AdminPanelSettings />, 
      show: user?.role === 'admin' 
    },
  ];

  const authItems = user ? [] : [
    { label: 'User Login', path: '/user-login', color: 'info', variant: 'outlined' },
    { label: 'Owner Login', path: '/owner-login', color: 'warning', variant: 'outlined' },
    { label: 'Admin Login', path: '/admin-login', color: 'error', variant: 'outlined' },
  ];

  const navItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
    hover: { scale: 1.05 },
  };

  const logoVariants = {
    hover: { 
      scale: 1.05,
      rotate: [0, -1, 1, 0],
      transition: { duration: 0.5 }
    },
  };

  const MobileDrawer = () => (
    <Drawer
      anchor="left"
      open={mobileDrawerOpen}
      onClose={() => setMobileDrawerOpen(false)}
      PaperProps={{
        sx: {
          width: 280,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        },
      }}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          House Rental
        </Typography>
        <IconButton onClick={() => setMobileDrawerOpen(false)} sx={{ color: 'white' }}>
          <Close />
        </IconButton>
      </Box>
      
      <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)' }} />
      
      <List sx={{ flex: 1 }}>
        {navigationItems
          .filter(item => item.show)
          .map((item) => (
            <ListItem
              key={item.path}
              button
              component={Link}
              to={item.path}
              onClick={() => setMobileDrawerOpen(false)}
              sx={{
                color: 'white',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                },
                bgcolor: isActivePage(item.path) ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
              }}
            >
              <ListItemIcon sx={{ color: 'white' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItem>
          ))}
      </List>

      {!user && (
        <>
          <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)' }} />
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, opacity: 0.8 }}>
              Login Options
            </Typography>
            {authItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                variant="outlined"
                fullWidth
                sx={{
                  mb: 1,
                  color: 'white',
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
                onClick={() => setMobileDrawerOpen(false)}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        </>
      )}

      {user && (
        <>
          <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)' }} />
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ mr: 2, bgcolor: 'rgba(255, 255, 255, 0.2)' }}>
                {getRoleIcon(user.role)}
              </Avatar>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {user.name}
                </Typography>
                <Chip
                  label={user.role?.toUpperCase()}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    fontSize: '0.7rem',
                  }}
                />
              </Box>
            </Box>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Logout />}
              onClick={handleLogout}
              sx={{
                color: 'white',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Logout
            </Button>
          </Box>
        </>
      )}
    </Drawer>
  );

  const UserMenu = () => (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={handleUserMenuClose}
      PaperProps={{
        sx: {
          mt: 1.5,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: 2,
        },
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary">
          Signed in as
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 600 }}>
          {user?.name}
        </Typography>
        <Chip
          label={user?.role?.toUpperCase()}
          size="small"
          color={getRoleColor(user?.role)}
          sx={{ mt: 1 }}
        />
      </Box>
      
      <MenuItem
        onClick={() => {
          const dashboardPath = user?.role === 'user' ? '/user-dashboard' : 
                               user?.role === 'owner' ? '/owner-dashboard' : 
                               '/admin-dashboard';
          navigate(dashboardPath);
          handleUserMenuClose();
        }}
      >
        <ListItemIcon>
          <Dashboard />
        </ListItemIcon>
        <ListItemText primary="Dashboard" />
      </MenuItem>
      
      <MenuItem onClick={handleLogout}>
        <ListItemIcon>
          <Logout />
        </ListItemIcon>
        <ListItemText primary="Logout" />
      </MenuItem>
    </Menu>
  );

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%)',
            animation: 'shimmer 3s ease-in-out infinite',
            '@keyframes shimmer': {
              '0%': { transform: 'translateX(-100%)' },
              '100%': { transform: 'translateX(100%)' },
            },
          },
        }}
      >
        <Container maxWidth="lg">
          <Toolbar sx={{ px: { xs: 0 } }}>
            {/* Mobile Menu Button */}
            {isMobile && (
              <IconButton
                edge="start"
                color="inherit"
                aria-label="menu"
                onClick={toggleMobileDrawer}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
            )}

            {/* Logo */}
            <motion.div
              variants={logoVariants}
              whileHover="hover"
              style={{ display: 'flex', alignItems: 'center' }}
            >
              <Typography
                variant="h6"
                component={Link}
                to="/"
                sx={{
                  flexGrow: 1,
                  fontWeight: 800,
                  fontSize: '1.5rem',
                  textDecoration: 'none',
                  color: 'white',
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                  position: 'relative',
                  zIndex: 2,
                  mr: 4,
                }}
              >
                House Rental
              </Typography>
            </motion.div>

            {/* Desktop Navigation */}
            {!isMobile && (
              <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                {navigationItems
                  .filter(item => item.show)
                  .map((item) => (
                    <motion.div
                      key={item.path}
                      variants={navItemVariants}
                      whileHover="hover"
                      style={{ marginRight: theme.spacing(1) }}
                    >
                      <Button
                        component={Link}
                        to={item.path}
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          px: 2,
                          py: 1,
                          borderRadius: 2,
                          transition: 'all 0.3s ease',
                          bgcolor: isActivePage(item.path) ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                          '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.15)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                          },
                        }}
                        startIcon={item.icon}
                      >
                        {item.label}
                      </Button>
                    </motion.div>
                  ))}
              </Box>
            )}

            {/* Right Side Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* Post Property Button for Owners */}
              {user?.role === 'owner' && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    component={Link}
                    to="/owner-add-listing"
                    variant="contained"
                    startIcon={<Add />}
                    sx={{
                      background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                      color: 'white',
                      fontWeight: 700,
                      px: 3,
                      py: 1,
                      borderRadius: 3,
                      textTransform: 'none',
                      boxShadow: '0 4px 15px rgba(67, 233, 123, 0.4)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #38f9d7 0%, #43e97b 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 6px 20px rgba(67, 233, 123, 0.6)',
                      },
                    }}
                  >
                    {isMobile ? 'Post' : 'Post Property'}
                  </Button>
                </motion.div>
              )}

              {/* User Menu or Auth Buttons */}
              {user ? (
                <motion.div whileHover={{ scale: 1.05 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                      p: 1,
                      borderRadius: 2,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                      },
                    }}
                    onClick={handleUserMenuOpen}
                  >
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        mr: isMobile ? 0 : 1,
                      }}
                    >
                      {getRoleIcon(user.role)}
                    </Avatar>
                    {!isMobile && (
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                          {user.name}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.8, lineHeight: 1.2 }}>
                          {user.role?.toUpperCase()}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </motion.div>
              ) : !isMobile ? (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {authItems.map((item) => (
                    <motion.div
                      key={item.path}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        component={Link}
                        to={item.path}
                        variant={item.variant}
                        color={item.color}
                        size="small"
                        sx={{
                          color: 'white',
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                          '&:hover': {
                            borderColor: 'white',
                            bgcolor: 'rgba(255, 255, 255, 0.1)',
                          },
                        }}
                      >
                        {item.label.split(' ')[0]}
                      </Button>
                    </motion.div>
                  ))}
                </Box>
              ) : null}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <MobileDrawer />

      {/* User Menu */}
      <UserMenu />
    </>
  );
};

export default EnhancedNavbar;