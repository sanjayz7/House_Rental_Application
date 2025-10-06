import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Box,
  Typography,
  Grid,
  Alert,
  Pagination,
  Stack,
  Chip,
  Button,
  Card,
  CardContent,
  Fab,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add,
  ViewModule,
  ViewList,
  FilterList,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import { useAuth } from '../../context/AuthContext';
import PropertyCard from './PropertyCard';
import SearchFilters from './SearchFilters';
import SimplePurchaseModal from '../SimplePurchaseModal';
import { 
  PropertyGridLoading, 
  PageLoadingOverlay 
} from './LoadingComponents';

// Sample properties data - moved outside component to avoid dependency issues
const sampleProperties = [
    {
      id: 1,
      listing_id: 1,
      title: "Luxury 3 BHK Apartment with Modern Interiors",
      location: "Chennai, Tamil Nadu",
      address: "Adyar, Chennai",
      price: 28000,
      deposit: 56000,
      area: "1,350 sqft",
      bedrooms: 3,
      bathrooms: 2,
      imageUrl: "/sample-properties/BedRoom.jpg",
      image_url: "/sample-properties/BedRoom.jpg",
      verified: true,
      furnished: "Fully Furnished",
      postedBy: "Owner",
      postedTime: "2 days ago",
      highlights: ["Premium Furnishing", "Security", "Power Backup", "Gym"],
      description: "Stunning 3 BHK apartment with premium furnishing, modern amenities, and prime location in Adyar",
      imageCount: 10,
      contact_number: "+91 9876543210",
      available_units: 1,
      owner_id: "owner1"
    },
    {
      id: 2,
      listing_id: 2,
      title: "Beautiful Villa with Garden & Front View",
      location: "Coimbatore, Tamil Nadu",
      address: "Race Course, Coimbatore", 
      price: 45000,
      deposit: 90000,
      area: "2,800 sqft",
      bedrooms: 4,
      bathrooms: 3,
      imageUrl: "/sample-properties/Front_View.jpg",
      image_url: "/sample-properties/Front_View.jpg",
      verified: true,
      furnished: "Semi-Furnished",
      postedBy: "Owner",
      postedTime: "1 week ago",
      highlights: ["Garden View", "Car Parking", "Spacious Hall", "Premium Location"],
      description: "Elegant villa with beautiful front view, spacious rooms, and well-maintained garden area",
      imageCount: 12,
      contact_number: "+91 9876543211",
      available_units: 1,
      owner_id: "owner2"
    },
    {
      id: 3,
      listing_id: 3,
      title: "Modern Kitchen & Dining Space",
      location: "Madurai, Tamil Nadu",
      address: "Anna Nagar, Madurai",
      price: 18000,
      deposit: 36000,
      area: "950 sqft",
      bedrooms: 2,
      bathrooms: 1,
      imageUrl: "/sample-properties/Kitchen.jpg",
      image_url: "/sample-properties/Kitchen.jpg",
      verified: true,
      furnished: "Semi-Furnished",
      postedBy: "Owner",
      postedTime: "3 days ago",
      highlights: ["Modern Kitchen", "Dining Area", "Natural Light", "Near IT Park"],
      description: "Cozy home with modern kitchen, perfect for small families or working professionals",
      imageCount: 8,
      contact_number: "+91 9876543212",
      available_units: 2,
      owner_id: "owner3"
    },
    {
      id: 4,
      listing_id: 4,
      title: "Spacious Balcony Home with City View",
      location: "Salem, Tamil Nadu",
      address: "Fairlands, Salem",
      price: 22000,
      deposit: 44000,
      area: "1,100 sqft",
      bedrooms: 2,
      bathrooms: 2,
      imageUrl: "/sample-properties/Balcony.jpg",
      image_url: "/sample-properties/Balcony.jpg",
      verified: true,
      furnished: "Unfurnished",
      postedBy: "Owner",
      postedTime: "5 days ago",
      highlights: ["Balcony View", "Cross Ventilation", "Parking", "24/7 Security"],
      description: "Beautiful home with spacious balcony offering great city views and natural lighting",
      imageCount: 9,
      contact_number: "+91 9876543213",
      available_units: 1,
      owner_id: "owner4"
    },
    {
      id: 5,
      listing_id: 5,
      title: "Elegant Hall & Living Space",
      location: "Trichy, Tamil Nadu",
      address: "Cantonment, Trichy",
      price: 20000,
      deposit: 40000,
      area: "1,200 sqft",
      bedrooms: 3,
      bathrooms: 2,
      imageUrl: "/sample-properties/Hall.jpg",
      image_url: "/sample-properties/Hall.jpg",
      verified: true,
      furnished: "Partially Furnished",
      postedBy: "Owner",
      postedTime: "1 week ago",
      highlights: ["Spacious Hall", "Wooden Flooring", "Natural Light", "Central Location"],
      description: "Spacious and elegant living space with beautiful interiors and premium location",
      imageCount: 7,
      contact_number: "+91 9876543214",
      available_units: 1,
      owner_id: "owner5"
    },
    {
      id: 6,
      listing_id: 6,
      title: "Premium Bathroom & Master Suite",
      location: "Erode, Tamil Nadu",
      address: "Perundurai Road, Erode",
      price: 16000,
      deposit: 32000,
      area: "900 sqft",
      bedrooms: 2,
      bathrooms: 2,
      imageUrl: "/sample-properties/BathRoom.jpg",
      image_url: "/sample-properties/BathRoom.jpg",
      verified: false,
      furnished: "Furnished",
      postedBy: "Owner",
      postedTime: "4 days ago",
      highlights: ["Premium Fixtures", "Master Bath", "Hot Water", "Modern Design"],
      description: "Modern home with premium bathroom fixtures and contemporary design elements",
      imageCount: 6,
      contact_number: "+91 9876543215",
      available_units: 2,
      owner_id: "owner6"
    },
    {
      id: 7,
      listing_id: 7,
      title: "Cozy Bedroom with Natural Light",
      location: "Vellore, Tamil Nadu",
      address: "Katpadi, Vellore",
      price: 14000,
      deposit: 28000,
      area: "800 sqft",
      bedrooms: 1,
      bathrooms: 1,
      imageUrl: "/sample-properties/BedRoom1.jpg",
      image_url: "/sample-properties/BedRoom1.jpg",
      verified: true,
      furnished: "Furnished",
      postedBy: "Owner",
      postedTime: "6 days ago",
      highlights: ["Natural Light", "Peaceful Area", "Good Ventilation", "Budget Friendly"],
      description: "Comfortable bedroom with excellent natural lighting, perfect for singles or students",
      imageCount: 5,
      contact_number: "+91 9876543216",
      available_units: 3,
      owner_id: "owner7"
    },
    {
      id: 8,
      listing_id: 8,
      title: "Grand Entrance & Welcoming Home",
      location: "Tirupur, Tamil Nadu",
      address: "Palladam Road, Tirupur",
      price: 26000,
      deposit: 52000,
      area: "1,450 sqft",
      bedrooms: 3,
      bathrooms: 2,
      imageUrl: "/sample-properties/Enterance.jpg",
      image_url: "/sample-properties/Enterance.jpg",
      verified: true,
      furnished: "Semi-Furnished",
      postedBy: "Owner",
      postedTime: "1 week ago",
      highlights: ["Grand Entrance", "Spacious Layout", "Family Friendly", "Secure Area"],
      description: "Impressive entrance leading to a well-designed family home with modern amenities",
      imageCount: 11,
      contact_number: "+91 9876543217",
      available_units: 1,
      owner_id: "owner8"
    }
  ];

const EnhancedShowList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Demo user for testing (remove in production)
  const demoUser = user || { role: 'user', name: 'Demo User', userId: 'demo123' };

  // State
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [purchaseAlert, setPurchaseAlert] = useState({ open: false, message: '', severity: 'success' });
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFilteredResults, setTotalFilteredResults] = useState(0);
  const pageSize = 12;
  
  // Filters
  const [filters, setFilters] = useState({});
  
  // UI state
  const [viewMode, setViewMode] = useState('grid');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, property: null });
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [selectedPropertyForPurchase, setSelectedPropertyForPurchase] = useState(null);
  
  // Location state - disabled for now
  // const [userLocation, setUserLocation] = useState(null);

  // Define fetchProperties function first
  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Start with all sample properties
      let filteredProperties = [...sampleProperties];
      
      // Apply search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase().trim();
        filteredProperties = filteredProperties.filter(property => 
          property.title.toLowerCase().includes(query) ||
          property.location.toLowerCase().includes(query) ||
          property.address.toLowerCase().includes(query) ||
          property.description.toLowerCase().includes(query) ||
          property.highlights.some(highlight => highlight.toLowerCase().includes(query))
        );
      }
      
      // Apply location filter
      if (filters.location) {
        filteredProperties = filteredProperties.filter(property => 
          property.location.toLowerCase().includes(filters.location.toLowerCase()) ||
          property.address.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      
      // Apply property type filter
      if (filters.propertyType) {
        const typeQuery = filters.propertyType.toLowerCase();
        filteredProperties = filteredProperties.filter(property => {
          const title = property.title.toLowerCase();
          if (typeQuery.includes('apartment')) return title.includes('apartment');
          if (typeQuery.includes('villa')) return title.includes('villa');
          if (typeQuery.includes('house') || typeQuery.includes('independent')) return title.includes('house') || title.includes('home');
          if (typeQuery.includes('studio') || typeQuery.includes('rk')) return title.includes('studio') || property.bedrooms === 1;
          return title.includes(typeQuery);
        });
      }
      
      // Apply price range filter
      if (filters.priceRange && Array.isArray(filters.priceRange)) {
        const [minPrice, maxPrice] = filters.priceRange;
        filteredProperties = filteredProperties.filter(property => 
          property.price >= minPrice && property.price <= maxPrice
        );
      }
      
      // Apply bedrooms filter
      if (filters.bedrooms) {
        const bedrooms = filters.bedrooms.toString();
        if (bedrooms.includes('+')) {
          const minBedrooms = parseInt(bedrooms.replace('+', ''));
          filteredProperties = filteredProperties.filter(property => 
            property.bedrooms >= minBedrooms
          );
        } else {
          filteredProperties = filteredProperties.filter(property => 
            property.bedrooms === parseInt(bedrooms)
          );
        }
      }
      
      // Apply bathrooms filter
      if (filters.bathrooms) {
        const bathrooms = filters.bathrooms.toString();
        if (bathrooms.includes('+')) {
          const minBathrooms = parseInt(bathrooms.replace('+', ''));
          filteredProperties = filteredProperties.filter(property => 
            property.bathrooms >= minBathrooms
          );
        } else {
          filteredProperties = filteredProperties.filter(property => 
            property.bathrooms === parseInt(bathrooms)
          );
        }
      }
      
      // Apply furnished filter
      if (filters.furnished) {
        filteredProperties = filteredProperties.filter(property => 
          property.furnished && property.furnished.toLowerCase().includes(filters.furnished.toLowerCase())
        );
      }
      
      // Apply posted by filter
      if (filters.postedBy) {
        filteredProperties = filteredProperties.filter(property => 
          property.postedBy && property.postedBy.toLowerCase() === filters.postedBy.toLowerCase()
        );
      }
      
      // Apply verified filter
      if (filters.verified === true) {
        filteredProperties = filteredProperties.filter(property => property.verified === true);
      }
      
      // Calculate pagination
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedProperties = filteredProperties.slice(startIndex, endIndex);
      
      setProperties(paginatedProperties);
      setTotalPages(Math.ceil(filteredProperties.length / pageSize));
      setTotalFilteredResults(filteredProperties.length);
      setError(null);
      
      // Log for debugging
      console.log('🏠 Properties: Applied filters:', filters);
      console.log('🏠 Properties: Filtered', filteredProperties.length, 'of', sampleProperties.length, 'properties');
      if (filteredProperties.length !== sampleProperties.length) {
        console.log('📊 Filtering active - showing filtered results');
      }
      
    } catch (err) {
      console.error('Error loading properties:', err);
      setError('Failed to load properties. Please try again.');
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, currentPage, pageSize]);

  // Parse URL parameters on component mount
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const urlFilters = {};
    
    for (let [key, value] of searchParams) {
      if (value) {
        if (key === 'minPrice' || key === 'maxPrice') {
          // Handle price range
          if (!urlFilters.priceRange) {
            urlFilters.priceRange = [10000, 100000];
          }
          if (key === 'minPrice') urlFilters.priceRange[0] = parseInt(value) || 10000;
          if (key === 'maxPrice') urlFilters.priceRange[1] = parseInt(value) || 100000;
        } else if (key === 'verified' || key === 'nearbyOnly') {
          urlFilters[key] = value === 'true';
        } else {
          urlFilters[key] = value;
        }
      }
    }
    
    if (Object.keys(urlFilters).length > 0) {
      setFilters(urlFilters);
    }
  }, []);

  // Fetch properties when filters or pagination change
  useEffect(() => {
    fetchProperties();
  }, [filters, currentPage, fetchProperties]);

  // const getUserLocation = () => {
  //   if (navigator.geolocation) {
  //     navigator.geolocation.getCurrentPosition(
  //       (position) => {
  //         const { latitude, longitude } = position.coords;
  //         setUserLocation({ lat: latitude, lng: longitude });
  //         toast.success('Location enabled for nearby listings');
  //       },
  //       (error) => {
  //         console.error('Error getting location:', error);
  //         toast.error('Unable to get your location. Please enable location services.');
  //       },
  //       { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  //     );
  //   } else {
  //     toast.error('Geolocation is not supported by this browser.');
  //   }
  // };

  const handleFiltersChange = (newFilters) => {
    console.log('🔍 Search: Applying new filters:', newFilters);
    
    // Update filters state
    setFilters(newFilters);
    
    // Reset to first page when filters change
    setCurrentPage(1);
    
    // Update URL with new filters
    const searchParams = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== '' && value !== false) {
        if (key === 'priceRange') {
          searchParams.set('minPrice', value[0]);
          searchParams.set('maxPrice', value[1]);
        } else {
          searchParams.set(key, Array.isArray(value) ? value.join(',') : value);
        }
      }
    });
    
    const newUrl = `${window.location.pathname}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    window.history.pushState({}, '', newUrl);
  };

  const handleSearch = (searchFilters) => {
    handleFiltersChange(searchFilters);
  };

  const handlePropertyAction = (property, action) => {
    switch (action) {
      case 'favorite':
        handleFavorite(property);
        break;
      case 'contact':
        handleContact(property);
        break;
      case 'view':
        handleViewDetails(property);
        break;
      case 'purchase':
        handlePurchase(property);
        break;
      case 'edit':
        handleEdit(property);
        break;
      case 'delete':
        setDeleteDialog({ open: true, property });
        break;
      default:
        console.warn('Unknown property action:', action);
        break;
    }
  };

  const handleFavorite = (property) => {
    const isFavorited = favorites.includes(property.id);
    
    if (isFavorited) {
      setFavorites(prev => prev.filter(id => id !== property.id));
      toast.success('Removed from favorites');
    } else {
      setFavorites(prev => [...prev, property.id]);
      toast.success('Added to favorites');
    }
  };

  const handleContact = (property) => {
    if (property.contact_number || property.phone) {
      const phoneNumber = property.contact_number || property.phone;
      window.open(`tel:${phoneNumber}`, '_self');
      toast.success('Opening phone app...');
    } else {
      toast.error('Contact information not available');
    }
  };

  const handleViewDetails = (property) => {
    navigate(`/show/${property.id || property.listing_id}`);
  };

  const handlePurchase = async (property) => {
    if (!demoUser) {
      toast.error('Please login to make a purchase request');
      return;
    }
    
    if (demoUser.role !== 'user') {
      toast.error('Only users can make purchase requests');
      return;
    }

    // Open the enhanced purchase modal
    setSelectedPropertyForPurchase(property);
    setPurchaseModalOpen(true);
  };

  const handleClosePurchaseModal = () => {
    setPurchaseModalOpen(false);
    setSelectedPropertyForPurchase(null);
  };

  const handleEdit = (property) => {
    navigate(`/show/edit/${property.id || property.listing_id}`);
  };

  const handleDelete = async () => {
    if (!deleteDialog.property) return;

    try {
      // Simulate delete process
      setProperties(prevProperties => 
        prevProperties.filter(p => p.id !== deleteDialog.property.id)
      );
      toast.success('Property deleted successfully');
      setDeleteDialog({ open: false, property: null });
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete property');
    }
  };

  const handlePageChange = (event, page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const getResultsText = () => {
    if (totalFilteredResults === 0) {
      return Object.keys(filters).length > 0 ? 'No properties match your filters' : 'No properties found';
    }
    
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(start + properties.length - 1, totalFilteredResults);
    
    let text = `Showing ${start}-${end} of ${totalFilteredResults} properties`;
    
    // Add filter information
    const activeFilters = Object.keys(filters).filter(key => {
      const value = filters[key];
      return value && value !== '' && value !== false && !(Array.isArray(value) && value.length === 0);
    });
    
    if (activeFilters.length > 0) {
      text += ` (${activeFilters.length} filter${activeFilters.length > 1 ? 's' : ''} applied)`;
    }
    
    return text;
  };

  if (loading && properties.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <PropertyGridLoading count={12} />
      </Container>
    );
  }

  return (
    <>
      <PageLoadingOverlay isLoading={loading && properties.length > 0} message="Updating results..." />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Page Header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <Box sx={{ mb: 4 }}>
            <motion.div variants={itemVariants}>
              <Typography 
                variant="h3" 
                component="h1" 
                sx={{ 
                  mb: 2,
                  fontWeight: 700,
                  color: 'text.primary',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Browse Properties
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Find your perfect rental home from our verified listings
              </Typography>
            </motion.div>
          </Box>

          {/* Search Filters */}
          <motion.div variants={itemVariants}>
            <SearchFilters
              key={JSON.stringify(filters)} // Force re-render when filters change
              initialFilters={filters}
              onFiltersChange={handleFiltersChange}
              onSearch={handleSearch}
              loading={loading}
            />
          </motion.div>

          {/* Results Header */}
          <motion.div variants={itemVariants}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Typography variant="h6" sx={{ mb: 0.5 }}>
                      {getResultsText()}
                    </Typography>
                    {Object.keys(filters).length > 0 && (
                      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                        {Object.entries(filters).map(([key, value]) => {
                          if (!value || value === '' || value === false) return null;
                          
                          let displayValue = value;
                          let displayKey = key;
                          
                          // Format display values
                          if (key === 'priceRange' && Array.isArray(value)) {
                            displayKey = 'Price';
                            displayValue = `₹${(value[0] / 1000)}K - ₹${(value[1] / 1000)}K`;
                          } else if (key === 'searchQuery') {
                            displayKey = 'Search';
                          } else if (key === 'propertyType') {
                            displayKey = 'Type';
                          } else if (key === 'bedrooms') {
                            displayKey = 'Bedrooms';
                            displayValue = value.toString().includes('+') ? value : `${value} BHK`;
                          } else if (key === 'bathrooms') {
                            displayKey = 'Bathrooms';
                          } else if (key === 'verified') {
                            displayKey = 'Verified Only';
                            displayValue = '';
                          }
                          
                          return (
                            <Chip
                              key={key}
                              label={displayValue ? `${displayKey}: ${displayValue}` : displayKey}
                              size="small"
                              variant="outlined"
                              color="primary"
                              onDelete={() => {
                                const newFilters = { ...filters };
                                delete newFilters[key];
                                setFilters(newFilters);
                              }}
                            />
                          );
                        })}
                      </Stack>
                    )}
                  </Box>
                  
                  <Stack direction="row" spacing={1} alignItems="center">
                    {/* View Mode Toggle */}
                    <Button
                      startIcon={<ViewModule />}
                      variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                      onClick={() => setViewMode('grid')}
                      size="small"
                    >
                      Grid
                    </Button>
                    <Button
                      startIcon={<ViewList />}
                      variant={viewMode === 'list' ? 'contained' : 'outlined'}
                      onClick={() => setViewMode('list')}
                      size="small"
                    >
                      List
                    </Button>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </motion.div>

          {/* Error State */}
          {error && (
            <motion.div variants={itemVariants}>
              <Alert 
                severity="error" 
                sx={{ mb: 3 }}
                action={
                  <Button color="inherit" size="small" onClick={fetchProperties}>
                    Retry
                  </Button>
                }
              >
                {error}
              </Alert>
            </motion.div>
          )}

          {/* Empty State */}
          {!loading && properties.length === 0 && !error && (
            <motion.div variants={itemVariants}>
              <Box
                sx={{
                  textAlign: 'center',
                  py: 8,
                  px: 4,
                }}
              >
                <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary' }}>
                  No properties found
                </Typography>
                <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
                  Try adjusting your search filters or browse all available properties.
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => {
                    // Clear all filters and reload
                    setFilters({});
                    setCurrentPage(1);
                  }}
                  startIcon={<FilterList />}
                >
                  Clear All Filters
                </Button>
              </Box>
            </motion.div>
          )}

          {/* Properties Grid */}
          {properties.length > 0 && (
            <motion.div variants={itemVariants}>
              <Grid container spacing={4}>
                <AnimatePresence>
                  {properties.map((property, index) => (
                    <Grid 
                      item 
                      xs={12} 
                      sm={6} 
                      md={viewMode === 'grid' ? 4 : 6} 
                      lg={viewMode === 'grid' ? 3 : 6}
                      key={property.id || property.listing_id}
                    >
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                      >
                        <PropertyCard
                          property={property}
                          onFavorite={(prop) => handlePropertyAction(prop, 'favorite')}
                          onContact={(prop) => handlePropertyAction(prop, 'contact')}
                          onViewDetails={(prop) => handlePropertyAction(prop, 'view')}
                          onPurchase={(prop) => handlePropertyAction(prop, 'purchase')}
                          onEdit={(prop) => handlePropertyAction(prop, 'edit')}
                          onDelete={(prop) => handlePropertyAction(prop, 'delete')}
                          isFavorited={favorites.includes(property.id || property.listing_id)}
                          showOwnerActions={demoUser?.role === 'owner' && property.owner_id === demoUser.userId}
                        />
                      </motion.div>
                    </Grid>
                  ))}
                </AnimatePresence>
              </Grid>

              {/* Pagination */}
              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                    sx={{
                      '& .MuiPaginationItem-root': {
                        fontSize: '1rem',
                      },
                    }}
                  />
                </Box>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Floating Action Button for Owners */}
        {demoUser?.role === 'owner' && (
          <Fab
            color="primary"
            aria-label="add property"
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
            component={Link}
            to="/owner-add-listing"
          >
            <Add />
          </Fab>
        )}
      </Container>

      {/* Purchase Alert Snackbar */}
      <Snackbar
        open={purchaseAlert.open}
        autoHideDuration={6000}
        onClose={() => setPurchaseAlert({ ...purchaseAlert, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setPurchaseAlert({ ...purchaseAlert, open: false })}
          severity={purchaseAlert.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {purchaseAlert.message}
        </Alert>
      </Snackbar>

        {/* Simple Purchase Modal */}
        <SimplePurchaseModal
          show={purchaseModalOpen}
          onClose={handleClosePurchaseModal}
          property={selectedPropertyForPurchase}
        />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, property: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Delete Property</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{deleteDialog.property?.title}"? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, property: null })}>
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EnhancedShowList;