import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  IconButton,
  Chip,
  Button,
  Stack,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  Favorite,
  FavoriteBorder,
  LocationOn,
  BedOutlined,
  BathtubOutlined,
  SquareFootOutlined,
  VerifiedOutlined,
  CallOutlined,
  VisibilityOutlined,
  DirectionsOutlined,
  PersonOutlined,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';

const PropertyCard = ({ 
  property, 
  onFavorite, 
  onContact, 
  onViewDetails,
  onPurchase,
  isFavorited = false,
  showOwnerActions = false,
  onEdit,
  onDelete
}) => {
  const theme = useTheme();
  const { user } = useAuth();
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const formatPrice = (price) => {
    return price ? `₹${price.toLocaleString()}/month` : 'Price not specified';
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = (e) => {
    // Try different fallback images
    if (e.target.src.includes('/api/placeholder/')) {
      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMDAgMTUwTDE2NSAxMjBMMTM1IDE1MEwxNjUgMTgwTDIwMCAxNTBaIiBmaWxsPSIjOUNBM0FGIi8+CjxjaXJjbGUgY3g9IjE0NSIgY3k9IjEwNSIgcj0iMTUiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+Cg==';
    } else {
      e.target.src = '/api/placeholder/400/300';
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.5,
        ease: "easeOut"
      }
    },
    hover: {
      y: -12,
      scale: 1.02,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    }
  };

  const imageVariants = {
    hidden: { scale: 1.1, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: { 
        duration: 0.6,
        ease: "easeOut"
      }
    },
    hover: {
      scale: 1.08,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.3s ease',
            zIndex: 1,
            pointerEvents: 'none',
          }
        }}
      >
        {/* Image Container */}
        <Box sx={{ position: 'relative', height: 240 }}>
          <motion.div
            variants={imageVariants}
            animate={isHovered ? "hover" : "visible"}
            style={{ height: '100%', width: '100%' }}
          >
            <CardMedia
              component="img"
              height="240"
              image={property.imageUrl || property.image_url || '/api/placeholder/400/300'}
              alt={property.title}
              onLoad={handleImageLoad}
              onError={handleImageError}
              sx={{
                objectFit: 'cover',
                filter: imageLoaded ? 'brightness(0.95) saturate(1.1)' : 'brightness(0.8)',
                transition: 'filter 0.3s ease',
                '&:hover': {
                  filter: 'brightness(1) saturate(1.2)',
                }
              }}
            />
          </motion.div>

          {/* Overlay Elements */}
          <Box
            sx={{
              position: 'absolute',
              top: 16,
              left: 16,
              right: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              zIndex: 2,
            }}
          >
            {/* Verification Badge */}
            <AnimatePresence>
              {property.verified && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3 }}
                >
                  <Chip
                    icon={<VerifiedOutlined />}
                    label="VERIFIED"
                    size="small"
                    sx={{
                      background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Favorite Button */}
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  onFavorite && onFavorite(property);
                }}
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  width: 40,
                  height: 40,
                  '&:hover': {
                    bgcolor: 'white',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
                  }
                }}
              >
                {isFavorited ? (
                  <Favorite sx={{ color: '#ff6b6b', fontSize: 20 }} />
                ) : (
                  <FavoriteBorder sx={{ color: '#6b7280', fontSize: 20 }} />
                )}
              </IconButton>
            </motion.div>
          </Box>

          {/* Property Type Badge */}
          {property.furnished && (
            <Chip
              label={property.furnished}
              size="small"
              sx={{
                position: 'absolute',
                top: 16,
                right: 70,
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                color: 'white',
                fontWeight: 700,
                fontSize: '0.7rem',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                zIndex: 2,
              }}
            />
          )}

          {/* Image Count Badge */}
          {property.imageCount && property.imageCount > 1 && (
            <Chip
              label={`${property.imageCount} photos`}
              size="small"
              sx={{
                position: 'absolute',
                bottom: 12,
                right: 12,
                bgcolor: 'rgba(0, 0, 0, 0.7)',
                color: 'white',
                fontSize: '0.7rem',
                zIndex: 2,
              }}
            />
          )}
        </Box>

        {/* Content */}
        <CardContent sx={{ flexGrow: 1, p: 2.5, position: 'relative', zIndex: 2 }}>
          {/* Posted Info */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Avatar sx={{ width: 20, height: 20, mr: 1, bgcolor: theme.palette.primary.light }}>
              <PersonOutlined sx={{ fontSize: 12 }} />
            </Avatar>
            <Typography variant="caption" color="text.secondary">
              {property.postedBy || 'Owner'} • {property.postedTime || 'Recently posted'}
            </Typography>
          </Box>

          {/* Title */}
          <Typography
            variant="h6"
            component="h3"
            sx={{
              fontWeight: 700,
              mb: 1,
              color: 'text.primary',
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              letterSpacing: '-0.025em',
            }}
          >
            {property.title}
          </Typography>

          {/* Location */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <LocationOn sx={{ color: 'text.secondary', fontSize: 16, mr: 0.5 }} />
            <Typography variant="body2" color="text.secondary" noWrap>
              {property.address || property.location}
            </Typography>
          </Box>

          {/* Property Details */}
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <Tooltip title="Bedrooms">
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BedOutlined sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {property.bedrooms || 'N/A'}
                </Typography>
              </Box>
            </Tooltip>
            <Tooltip title="Bathrooms">
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BathtubOutlined sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {property.bathrooms || 'N/A'}
                </Typography>
              </Box>
            </Tooltip>
            {property.area && (
              <Tooltip title="Area">
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <SquareFootOutlined sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {property.area}
                  </Typography>
                </Box>
              </Tooltip>
            )}
          </Stack>

          {/* Description */}
          {property.description && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                lineHeight: 1.6,
              }}
            >
              {property.description}
            </Typography>
          )}

          {/* Highlights */}
          {property.highlights && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
              {property.highlights.slice(0, 3).map((highlight, index) => (
                <Chip
                  key={index}
                  label={highlight}
                  size="small"
                  variant="outlined"
                  sx={{
                    fontSize: '0.7rem',
                    height: 24,
                    borderColor: 'primary.light',
                    color: 'primary.main',
                  }}
                />
              ))}
            </Box>
          )}

          {/* Price */}
          <Box
            sx={{
              p: 2,
              mb: 2,
              background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
              borderRadius: 2,
              border: '1px solid rgba(0, 0, 0, 0.05)',
            }}
          >
            <Typography
              variant="h5"
              component="div"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                mb: 0.5,
              }}
            >
              {formatPrice(property.price)}
            </Typography>
            {property.deposit && (
              <Typography variant="caption" color="text.secondary">
                + Deposit ₹{property.deposit.toLocaleString()}
              </Typography>
            )}
          </Box>

          {/* Action Buttons */}
          <Stack spacing={1}>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<VisibilityOutlined />}
                onClick={() => onViewDetails && onViewDetails(property)}
                sx={{ flex: 1 }}
              >
                View Details
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<CallOutlined />}
                onClick={() => onContact && onContact(property)}
                sx={{ flex: 1 }}
              >
                Contact
              </Button>
            </Stack>

            {/* Secondary Actions */}
            <Stack direction="row" spacing={1}>
              {user?.role === 'user' && onPurchase && (
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  fullWidth
                  onClick={() => onPurchase(property)}
                  sx={{
                    background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #2bb554 0%, #2dd4bf 100%)',
                    }
                  }}
                >
                  🏠 Buy for FREE
                </Button>
              )}
              
              <Button
                variant="outlined"
                size="small"
                startIcon={<DirectionsOutlined />}
                onClick={() => {
                  // Open Google Maps with directions
                  const address = encodeURIComponent(property.address || property.location);
                  window.open(`https://maps.google.com?q=${address}`, '_blank');
                }}
                sx={{ flex: 1 }}
              >
                Directions
              </Button>
            </Stack>

            {/* Owner Actions */}
            {showOwnerActions && (
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => onEdit && onEdit(property)}
                  sx={{ flex: 1 }}
                >
                  Edit
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={() => onDelete && onDelete(property)}
                  sx={{ flex: 1 }}
                >
                  Delete
                </Button>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PropertyCard;