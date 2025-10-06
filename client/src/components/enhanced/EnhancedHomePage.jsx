import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Stack,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Home,
  Verified,
  Phone,
  Navigation,
  Star,
  Security,
  PlayArrow,
  ArrowForward,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SearchFilters from './SearchFilters';
import PropertyCard from './PropertyCard';
import { AnimatedSpinner } from './LoadingComponents';

const EnhancedHomePage = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sample properties data with enhanced structure using real images
  const sampleProperties = [
    {
      id: 1,
      title: "Luxury 3 BHK Apartment with Modern Interiors",
      location: "Chennai, Tamil Nadu",
      address: "Adyar, Chennai",
      price: 28000,
      deposit: 56000,
      area: "1,350 sqft",
      bedrooms: 3,
      bathrooms: 2,
      imageUrl: "/sample-properties/BedRoom.jpg",
      verified: true,
      furnished: "Fully Furnished",
      postedBy: "Owner",
      postedTime: "2 days ago",
      highlights: ["Premium Furnishing", "Security", "Power Backup", "Gym"],
      description: "Stunning 3 BHK apartment with premium furnishing, modern amenities, and prime location in Adyar",
      imageCount: 10,
      contact_number: "+91 9876543210",
      available_units: 1,
    },
    {
      id: 2,
      title: "Beautiful Villa with Garden & Front View",
      location: "Coimbatore, Tamil Nadu",
      address: "Race Course, Coimbatore", 
      price: 45000,
      deposit: 90000,
      area: "2,800 sqft",
      bedrooms: 4,
      bathrooms: 3,
      imageUrl: "/sample-properties/Front_View.jpg",
      verified: true,
      furnished: "Semi-Furnished",
      postedBy: "Owner",
      postedTime: "1 week ago",
      highlights: ["Garden View", "Car Parking", "Spacious Hall", "Premium Location"],
      description: "Elegant villa with beautiful front view, spacious rooms, and well-maintained garden area",
      imageCount: 12,
      contact_number: "+91 9876543211",
      available_units: 1,
    },
    {
      id: 3,
      title: "Modern Kitchen & Dining Space",
      location: "Madurai, Tamil Nadu",
      address: "Anna Nagar, Madurai",
      price: 18000,
      deposit: 36000,
      area: "950 sqft",
      bedrooms: 2,
      bathrooms: 1,
      imageUrl: "/sample-properties/Kitchen.jpg",
      verified: true,
      furnished: "Semi-Furnished",
      postedBy: "Owner",
      postedTime: "3 days ago",
      highlights: ["Modern Kitchen", "Dining Area", "Natural Light", "Near IT Park"],
      description: "Cozy home with modern kitchen, perfect for small families or working professionals",
      imageCount: 8,
      contact_number: "+91 9876543212",
      available_units: 2,
    },
    {
      id: 4,
      title: "Spacious Balcony Home with City View",
      location: "Salem, Tamil Nadu",
      address: "Fairlands, Salem",
      price: 22000,
      deposit: 44000,
      area: "1,100 sqft",
      bedrooms: 2,
      bathrooms: 2,
      imageUrl: "/sample-properties/Balcony.jpg",
      verified: true,
      furnished: "Unfurnished",
      postedBy: "Owner",
      postedTime: "5 days ago",
      highlights: ["Balcony View", "Cross Ventilation", "Parking", "24/7 Security"],
      description: "Beautiful home with spacious balcony offering great city views and natural lighting",
      imageCount: 9,
      contact_number: "+91 9876543213",
      available_units: 1,
    },
    {
      id: 5,
      title: "Elegant Hall & Living Space",
      location: "Trichy, Tamil Nadu",
      address: "Cantonment, Trichy",
      price: 20000,
      deposit: 40000,
      area: "1,200 sqft",
      bedrooms: 3,
      bathrooms: 2,
      imageUrl: "/sample-properties/Hall.jpg",
      verified: true,
      furnished: "Partially Furnished",
      postedBy: "Owner",
      postedTime: "1 week ago",
      highlights: ["Spacious Hall", "Wooden Flooring", "Natural Light", "Central Location"],
      description: "Spacious and elegant living space with beautiful interiors and premium location",
      imageCount: 7,
      contact_number: "+91 9876543214",
      available_units: 1,
    },
    {
      id: 6,
      title: "Premium Bathroom & Master Suite",
      location: "Erode, Tamil Nadu",
      address: "Perundurai Road, Erode",
      price: 16000,
      deposit: 32000,
      area: "900 sqft",
      bedrooms: 2,
      bathrooms: 2,
      imageUrl: "/sample-properties/BathRoom.jpg",
      verified: false,
      furnished: "Furnished",
      postedBy: "Owner",
      postedTime: "4 days ago",
      highlights: ["Premium Fixtures", "Master Bath", "Hot Water", "Modern Design"],
      description: "Modern home with premium bathroom fixtures and contemporary design elements",
      imageCount: 6,
      contact_number: "+91 9876543215",
      available_units: 2,
    }
  ];

  const features = [
    {
      icon: <Home sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Nearby Listings',
      description: 'Find houses within 5km radius using GPS location',
      color: 'primary',
    },
    {
      icon: <Verified sx={{ fontSize: 40, color: 'success.main' }} />,
      title: 'Verified Properties',
      description: 'All listings are verified by our admin team',
      color: 'success',
    },
    {
      icon: <Phone sx={{ fontSize: 40, color: 'info.main' }} />,
      title: 'Direct Contact',
      description: 'Contact owners directly through the app',
      color: 'info',
    },
    {
      icon: <Navigation sx={{ fontSize: 40, color: 'warning.main' }} />,
      title: 'Instant Navigation',
      description: 'Get directions to properties after confirmation',
      color: 'warning',
    },
    {
      icon: <Star sx={{ fontSize: 40, color: 'secondary.main' }} />,
      title: 'User Ratings',
      description: 'Rate and review properties you visit',
      color: 'secondary',
    },
    {
      icon: <Security sx={{ fontSize: 40, color: 'error.main' }} />,
      title: 'Secure Platform',
      description: 'Safe and reliable rental platform',
      color: 'error',
    },
  ];

  useEffect(() => {
    // Simulate loading featured properties
    const timer = setTimeout(() => {
      setFeaturedProperties(sampleProperties);
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (filters) => {
    // Convert filters to URL params and navigate
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== '' && value !== false) {
        if (key === 'priceRange') {
          params.set('minPrice', value[0]);
          params.set('maxPrice', value[1]);
        } else {
          params.set(key, value);
        }
      }
    });
    navigate(`/listings?${params.toString()}`);
  };

  const handlePropertyAction = (property, action) => {
    // Handle property actions (favorite, contact, view details, etc.)
    console.log(`${action} for property:`, property.id);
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

  return (
    <Box sx={{ minHeight: '100vh' }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated Background Elements */}
        <motion.div
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 50,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            position: 'absolute',
            top: -100,
            right: -100,
            width: 300,
            height: 300,
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
          }}
        />
        
        <motion.div
          animate={{
            y: [-20, 20, -20],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            position: 'absolute',
            bottom: -50,
            left: -50,
            width: 200,
            height: 200,
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '50%',
          }}
        />

        <Container maxWidth="lg">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <Box textAlign="center" sx={{ position: 'relative', zIndex: 2 }}>
              <motion.div variants={itemVariants}>
                <Typography
                  variant="h1"
                  component="h1"
                  sx={{
                    fontSize: { xs: '2.5rem', md: '4rem' },
                    fontWeight: 800,
                    mb: 3,
                    background: 'linear-gradient(45deg, #ffffff 30%, #f0f8ff 90%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Find Your Perfect Rental Home
                </Typography>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Typography
                  variant="h5"
                  sx={{
                    fontSize: { xs: '1.1rem', md: '1.4rem' },
                    mb: 5,
                    opacity: 0.95,
                    maxWidth: 600,
                    mx: 'auto',
                    lineHeight: 1.6,
                  }}
                >
                  Discover verified rental properties near you with instant navigation and secure booking
                </Typography>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Stack 
                  direction={{ xs: 'column', sm: 'row' }} 
                  spacing={3}
                  justifyContent="center"
                  alignItems="center"
                >
                  {!user ? (
                    <>
                      <Button
                        component={Link}
                        to="/register"
                        variant="contained"
                        size="large"
                        sx={{
                          py: 2,
                          px: 4,
                          fontSize: '1.1rem',
                          background: 'rgba(255, 255, 255, 0.15)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          color: 'white',
                          '&:hover': {
                            background: 'rgba(255, 255, 255, 0.25)',
                            transform: 'translateY(-2px)',
                          },
                        }}
                        endIcon={<PlayArrow />}
                      >
                        Get Started
                      </Button>
                      
                      <Button
                        component={Link}
                        to="/listings"
                        variant="outlined"
                        size="large"
                        sx={{
                          py: 2,
                          px: 4,
                          fontSize: '1.1rem',
                          color: 'white',
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                          '&:hover': {
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            borderColor: 'white',
                            transform: 'translateY(-2px)',
                          },
                        }}
                        endIcon={<ArrowForward />}
                      >
                        Browse Properties
                      </Button>
                    </>
                  ) : (
                    <Button
                      component={Link}
                      to="/listings"
                      variant="contained"
                      size="large"
                      sx={{
                        py: 2,
                        px: 5,
                        fontSize: '1.2rem',
                        background: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        '&:hover': {
                          background: 'rgba(255, 255, 255, 0.25)',
                          transform: 'translateY(-2px)',
                        },
                      }}
                      endIcon={<ArrowForward />}
                    >
                      Explore Properties
                    </Button>
                  )}
                </Stack>
              </motion.div>
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* Search Section */}
      <Container maxWidth="lg" sx={{ mt: -4, position: 'relative', zIndex: 3 }}>
        <SearchFilters
          onSearch={handleSearch}
          onFiltersChange={(filters) => console.log('Filters changed:', filters)}
        />
      </Container>

      {/* Featured Properties */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={containerVariants}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
            <motion.div variants={itemVariants}>
              <Typography variant="h2" component="h2" sx={{ color: 'text.primary', fontWeight: 700 }}>
                Featured Properties
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                Handpicked properties for you
              </Typography>
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <Button
                component={Link}
                to="/listings"
                variant="outlined"
                size="large"
                endIcon={<ArrowForward />}
              >
                View All Properties
              </Button>
            </motion.div>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <AnimatedSpinner message="Loading featured properties..." />
            </Box>
          ) : (
            <Grid container spacing={4}>
              {featuredProperties.slice(0, 4).map((property, index) => (
                <Grid item xs={12} sm={6} lg={3} key={property.id}>
                  <motion.div
                    variants={itemVariants}
                    transition={{ delay: index * 0.1 }}
                  >
                    <PropertyCard
                      property={property}
                      onFavorite={(prop) => handlePropertyAction(prop, 'favorite')}
                      onContact={(prop) => handlePropertyAction(prop, 'contact')}
                      onViewDetails={(prop) => handlePropertyAction(prop, 'view')}
                      onPurchase={(prop) => handlePropertyAction(prop, 'purchase')}
                    />
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}
        </motion.div>
      </Container>

      {/* Features Section */}
      <Box sx={{ bgcolor: alpha(theme.palette.primary.main, 0.02), py: 8 }}>
        <Container maxWidth="lg">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={containerVariants}
          >
            <Box textAlign="center" sx={{ mb: 8 }}>
              <motion.div variants={itemVariants}>
                <Typography variant="h2" component="h2" sx={{ mb: 2, fontWeight: 700 }}>
                  Why Choose House Rental Finder?
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  Comprehensive features designed for your rental journey
                </Typography>
              </motion.div>
            </Box>

            <Grid container spacing={4}>
              {features.map((feature, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <motion.div
                    variants={itemVariants}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card
                      sx={{
                        height: '100%',
                        textAlign: 'center',
                        p: 3,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: theme.shadows[8],
                        },
                      }}
                    >
                      <CardContent>
                        <Box sx={{ mb: 3 }}>
                          {feature.icon}
                        </Box>
                        <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                          {feature.title}
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                          {feature.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </motion.div>
        </Container>
      </Box>

      {/* How It Works */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={containerVariants}
        >
          <Box textAlign="center" sx={{ mb: 8 }}>
            <motion.div variants={itemVariants}>
              <Typography variant="h2" component="h2" sx={{ mb: 2, fontWeight: 700 }}>
                How It Works
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Simple steps to find your perfect home
              </Typography>
            </motion.div>
          </Box>

          <Grid container spacing={6}>
            {[
              {
                step: '01',
                title: 'Search & Filter',
                description: 'Find properties by location, price, bedrooms, and more with our advanced filters',
              },
              {
                step: '02',
                title: 'View Details',
                description: 'Browse high-quality photos, detailed descriptions, and contact information',
              },
              {
                step: '03',
                title: 'Contact & Visit',
                description: 'Get directions and schedule a visit with the property owner directly',
              },
            ].map((item, index) => (
              <Grid item xs={12} md={4} key={index}>
                <motion.div
                  variants={itemVariants}
                  transition={{ delay: index * 0.2 }}
                >
                  <Box textAlign="center">
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                        fontWeight: 800,
                        mx: 'auto',
                        mb: 3,
                        boxShadow: theme.shadows[4],
                      }}
                    >
                      {item.step}
                    </Box>
                    <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {item.description}
                    </Typography>
                  </Box>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </motion.div>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: 8,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="md">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}
          >
            <Box textAlign="center">
              <motion.div variants={itemVariants}>
                <Typography variant="h3" component="h2" sx={{ mb: 3, fontWeight: 700 }}>
                  Ready to Find Your Home?
                </Typography>
                <Typography variant="h6" sx={{ mb: 5, opacity: 0.9 }}>
                  Join thousands of users who have found their perfect rental through our platform
                </Typography>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Stack 
                  direction={{ xs: 'column', sm: 'row' }} 
                  spacing={3}
                  justifyContent="center"
                >
                  {!user ? (
                    <>
                      <Button
                        component={Link}
                        to="/register"
                        variant="contained"
                        size="large"
                        sx={{
                          py: 2,
                          px: 4,
                          fontSize: '1.1rem',
                          background: 'rgba(255, 255, 255, 0.15)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          color: 'white',
                          '&:hover': {
                            background: 'rgba(255, 255, 255, 0.25)',
                          },
                        }}
                      >
                        Create Account
                      </Button>
                      <Button
                        component={Link}
                        to="/login"
                        variant="outlined"
                        size="large"
                        sx={{
                          py: 2,
                          px: 4,
                          fontSize: '1.1rem',
                          color: 'white',
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                          '&:hover': {
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            borderColor: 'white',
                          },
                        }}
                      >
                        Login
                      </Button>
                    </>
                  ) : (
                    <Button
                      component={Link}
                      to="/listings"
                      variant="contained"
                      size="large"
                      sx={{
                        py: 2,
                        px: 5,
                        fontSize: '1.2rem',
                        background: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        '&:hover': {
                          background: 'rgba(255, 255, 255, 0.25)',
                        },
                      }}
                    >
                      Browse Properties Now
                    </Button>
                  )}
                </Stack>
              </motion.div>
            </Box>
          </motion.div>
        </Container>
      </Box>
    </Box>
  );
};

export default EnhancedHomePage;