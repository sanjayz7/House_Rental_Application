import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Skeleton,
  Grid,
  Typography,
  CircularProgress,
  LinearProgress,
  Stack,
} from '@mui/material';
import { motion } from 'framer-motion';

// Property Card Skeleton
export const PropertyCardSkeleton = () => {
  return (
    <Card sx={{ height: '100%', maxWidth: 345 }}>
      <Skeleton 
        variant="rectangular" 
        height={240} 
        animation="wave"
        sx={{ borderRadius: '4px 4px 0 0' }}
      />
      <CardContent>
        <Stack spacing={1}>
          <Skeleton variant="text" width="60%" height={20} animation="wave" />
          <Skeleton variant="text" width="100%" height={24} animation="wave" />
          <Skeleton variant="text" width="80%" height={20} animation="wave" />
          
          <Box sx={{ display: 'flex', gap: 1, my: 1 }}>
            <Skeleton variant="circular" width={24} height={24} animation="wave" />
            <Skeleton variant="circular" width={24} height={24} animation="wave" />
            <Skeleton variant="circular" width={24} height={24} animation="wave" />
          </Box>
          
          <Skeleton variant="text" width="100%" height={20} animation="wave" />
          <Skeleton variant="text" width="90%" height={20} animation="wave" />
          <Skeleton variant="text" width="70%" height={20} animation="wave" />
          
          <Box sx={{ my: 2 }}>
            <Skeleton variant="text" width="40%" height={32} animation="wave" />
            <Skeleton variant="text" width="60%" height={16} animation="wave" />
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Skeleton variant="rounded" width="48%" height={36} animation="wave" />
            <Skeleton variant="rounded" width="48%" height={36} animation="wave" />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

// Property Grid Loading
export const PropertyGridLoading = ({ count = 6 }) => {
  return (
    <Grid container spacing={3}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid item xs={12} sm={6} md={4} key={index}>
          <PropertyCardSkeleton />
        </Grid>
      ))}
    </Grid>
  );
};

// Animated Loading Spinner
export const AnimatedSpinner = ({ size = 40, color = 'primary', message = 'Loading...' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 200,
        p: 3,
      }}
    >
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        <CircularProgress size={size} color={color} thickness={4} />
      </motion.div>
      
      {message && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 2, textAlign: 'center' }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

// Pulse Loading
export const PulseLoader = ({ width = '100%', height = 200 }) => {
  return (
    <motion.div
      animate={{
        opacity: [0.5, 1, 0.5],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <Box
        sx={{
          width,
          height,
          borderRadius: 2,
          background: 'linear-gradient(135deg, #f0f2f5 0%, #e4e7eb 100%)',
        }}
      />
    </motion.div>
  );
};

// Progress Bar with Animation
export const AnimatedProgress = ({ progress = 0, label = '' }) => {
  return (
    <Box sx={{ width: '100%', p: 2 }}>
      {label && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {label}
        </Typography>
      )}
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            height: 8,
            borderRadius: 4,
            bgcolor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              borderRadius: 4,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            },
          }}
        />
      </motion.div>
    </Box>
  );
};

// Dashboard Stats Skeleton
export const DashboardStatsSkeleton = () => {
  return (
    <Grid container spacing={3}>
      {[1, 2, 3, 4].map((index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Skeleton variant="circular" width={40} height={40} />
                <Skeleton variant="text" width="60%" height={24} />
                <Skeleton variant="text" width="80%" height={32} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

// Search Results Loading
export const SearchResultsLoading = () => {
  return (
    <Box sx={{ width: '100%' }}>
      {/* Search Bar Skeleton */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Skeleton variant="rounded" height={56} />
            </Grid>
            <Grid item xs={12} md={3}>
              <Skeleton variant="rounded" height={56} />
            </Grid>
            <Grid item xs={12} md={3}>
              <Skeleton variant="rounded" height={56} />
            </Grid>
            <Grid item xs={12} md={3}>
              <Skeleton variant="rounded" height={56} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Results Header */}
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="text" width={200} height={32} />
        <Skeleton variant="text" width={150} height={20} />
      </Box>

      {/* Property Grid */}
      <PropertyGridLoading count={6} />
    </Box>
  );
};

// Floating Action Button with Loading
export const FloatingActionLoader = ({ isLoading, children, ...props }) => {
  return (
    <motion.div
      whileHover={{ scale: isLoading ? 1 : 1.1 }}
      whileTap={{ scale: isLoading ? 1 : 0.95 }}
      animate={isLoading ? { rotate: 360 } : {}}
      transition={
        isLoading
          ? { duration: 2, repeat: Infinity, ease: "linear" }
          : { duration: 0.2 }
      }
      {...props}
    >
      {isLoading ? <CircularProgress size={24} color="inherit" /> : children}
    </motion.div>
  );
};

// Page Loading Overlay
export const PageLoadingOverlay = ({ isLoading, message = 'Loading page...' }) => {
  if (!isLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        <AnimatedSpinner size={60} message={message} />
      </Box>
    </motion.div>
  );
};

// Shimmer Effect Component
export const ShimmerEffect = ({ width = '100%', height = 200, borderRadius = 8 }) => {
  return (
    <Box
      sx={{
        width,
        height,
        borderRadius,
        background: 'linear-gradient(90deg, #f0f2f5 25%, #e4e7eb 50%, #f0f2f5 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite',
        '@keyframes shimmer': {
          '0%': {
            backgroundPosition: '-200% 0',
          },
          '100%': {
            backgroundPosition: '200% 0',
          },
        },
      }}
    />
  );
};

export default {
  PropertyCardSkeleton,
  PropertyGridLoading,
  AnimatedSpinner,
  PulseLoader,
  AnimatedProgress,
  DashboardStatsSkeleton,
  SearchResultsLoading,
  FloatingActionLoader,
  PageLoadingOverlay,
  ShimmerEffect,
};