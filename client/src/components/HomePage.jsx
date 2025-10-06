import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Search form state
  const [searchFilters, setSearchFilters] = useState({
    location: '',
    propertyType: '',
    budget: '',
    bedrooms: '',
    furnishing: '',
    postedBy: '',
    availableFor: ''
  });

  // Handle search form input changes
  const handleFilterChange = (field, value) => {
    setSearchFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle search submission
  const handleSearch = () => {
    // Filter out empty values
    const activeFilters = Object.entries(searchFilters).reduce((acc, [key, value]) => {
      if (value && value !== '') {
        acc[key] = value;
      }
      return acc;
    }, {});

    // Navigate to listings page with search parameters
    const searchParams = new URLSearchParams(activeFilters);
    navigate(`/listings?${searchParams.toString()}`);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchFilters({
      location: '',
      propertyType: '',
      budget: '',
      bedrooms: '',
      furnishing: '',
      postedBy: '',
      availableFor: ''
    });
  };

  // Handle Enter key press in form
  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSearch();
    }
  };

  // Sample property photos for the gallery
  const sampleProperties = [
    {
      id: 1,
      title: "Modern 3 BHK Apartment",
      location: "Chennai, Tamil Nadu",
      price: "₹25,000/month",
      deposit: "₹50,000",
      area: "1,200 sqft",
      bedrooms: 3,
      bathrooms: 2,
      image: "/sample-properties/BedRoom.jpg",
      verified: true,
      postedBy: "Owner",
      postedTime: "2 days ago",
      highlights: ["Furnished", "Parking", "Security"]
    },
    {
      id: 2,
      title: "Luxury Villa with Garden",
      location: "Coimbatore, Tamil Nadu", 
      price: "₹45,000/month",
      deposit: "₹90,000",
      area: "2,500 sqft",
      bedrooms: 4,
      bathrooms: 3,
      image: "/sample-properties/Front_View.jpg",
      verified: true,
      postedBy: "Owner",
      postedTime: "1 week ago",
      highlights: ["Private Garden", "Full Power Backup", "Servant Quarters"]
    },
    {
      id: 3,
      title: "Cozy Studio Apartment",
      location: "Madurai, Tamil Nadu",
      price: "₹15,000/month",
      deposit: "₹30,000",
      area: "800 sqft",
      bedrooms: 1,
      bathrooms: 1,
      image: "/sample-properties/Kitchen.jpg",
      verified: false,
      postedBy: "Owner",
      postedTime: "3 days ago",
      highlights: ["Furnished", "Kitchen", "Balcony"]
    },
    {
      id: 4,
      title: "Family House with Balcony",
      location: "Salem, Tamil Nadu",
      price: "₹35,000/month",
      deposit: "₹70,000",
      area: "1,800 sqft",
      bedrooms: 3,
      bathrooms: 2,
      image: "/sample-properties/Balcony.jpg",
      verified: true,
      postedBy: "Owner",
      postedTime: "5 days ago",
      highlights: ["Balcony", "Parking", "Children's Play Area"]
    }
  ];

  const features = [
    {
      icon: '🏠',
      title: 'Nearby Listings',
      description: 'Find houses within 5km radius using GPS location'
    },
    {
      icon: '✅',
      title: 'Verified Properties',
      description: 'All listings are verified by our admin team'
    },
    {
      icon: '📱',
      title: 'Direct Contact',
      description: 'Contact owners directly through the app'
    },
    {
      icon: '🗺️',
      title: 'Instant Navigation',
      description: 'Get directions to properties after confirmation'
    },
    {
      icon: '⭐',
      title: 'User Ratings',
      description: 'Rate and review properties you visit'
    },
    {
      icon: '🔒',
      title: 'Secure Platform',
      description: 'Safe and reliable rental platform'
    }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section text-center py-5 mb-5">
        <Container>
          <h1 className="display-4 mb-4">Find Your Perfect Rental Home</h1>
          <p className="lead mb-4">
            Discover verified rental properties near you with instant navigation and secure booking
          </p>
          <div className="hero-buttons">
            {!user ? (
              <>
                <Button as={Link} to="/register" variant="primary" size="lg" className="me-3">
                  Create Account
                </Button>
                <Button as={Link} to="/login" variant="outline-primary" size="lg" className="me-3">
                  Login
                </Button>
                <Button as={Link} to="/listings" variant="outline-light" size="lg">
                  Browse Listings
                </Button>
              </>
            ) : (
              <Button as={Link} to="/listings" variant="primary" size="lg">
                Browse Properties
              </Button>
            )}
          </div>
        </Container>
      </div>

      {/* Search and Filter Section */}
      <Container className="mb-5">
        <Card className="search-filter-card">
          <Card.Body className="p-4">
            <h4 className="mb-3">Search Properties</h4>
            <form onKeyPress={handleKeyPress}>
              <Row>
                <Col md={3} className="mb-3">
                  <label className="form-label">Location</label>
                  <select 
                    className="form-select"
                    value={searchFilters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                  >
                    <option value="">Select Location</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Coimbatore">Coimbatore</option>
                    <option value="Madurai">Madurai</option>
                    <option value="Salem">Salem</option>
                    <option value="Trichy">Trichy</option>
                    <option value="Erode">Erode</option>
                    <option value="Tirupur">Tirupur</option>
                    <option value="Vellore">Vellore</option>
                  </select>
                </Col>
                <Col md={3} className="mb-3">
                  <label className="form-label">Property Type</label>
                  <select 
                    className="form-select"
                    value={searchFilters.propertyType}
                    onChange={(e) => handleFilterChange('propertyType', e.target.value)}
                  >
                    <option value="">All Types</option>
                    <option value="Independent House/Villa">Independent House/Villa</option>
                    <option value="Residential Apartment">Residential Apartment</option>
                    <option value="Independent/Builder Floor">Independent/Builder Floor</option>
                    <option value="1 RK/Studio Apartment">1 RK/Studio Apartment</option>
                  </select>
                </Col>
                <Col md={3} className="mb-3">
                  <label className="form-label">Budget</label>
                  <select 
                    className="form-select"
                    value={searchFilters.budget}
                    onChange={(e) => handleFilterChange('budget', e.target.value)}
                  >
                    <option value="">Any Budget</option>
                    <option value="10000-25000">₹10,000 - ₹25,000</option>
                    <option value="25000-50000">₹25,000 - ₹50,000</option>
                    <option value="50000-100000">₹50,000 - ₹1 Lac</option>
                    <option value="100000+">₹1 Lac+</option>
                  </select>
                </Col>
                <Col md={3} className="mb-3">
                  <label className="form-label">Bedrooms</label>
                  <select 
                    className="form-select"
                    value={searchFilters.bedrooms}
                    onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
                  >
                    <option value="">Any</option>
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4+">4+ BHK</option>
                  </select>
                </Col>
              </Row>
              <Row>
                <Col md={3} className="mb-3">
                  <label className="form-label">Furnishing</label>
                  <select 
                    className="form-select"
                    value={searchFilters.furnishing}
                    onChange={(e) => handleFilterChange('furnishing', e.target.value)}
                  >
                    <option value="">Any</option>
                    <option value="Furnished">Furnished</option>
                    <option value="Semi-Furnished">Semi-Furnished</option>
                    <option value="Unfurnished">Unfurnished</option>
                  </select>
                </Col>
                <Col md={3} className="mb-3">
                  <label className="form-label">Posted By</label>
                  <select 
                    className="form-select"
                    value={searchFilters.postedBy}
                    onChange={(e) => handleFilterChange('postedBy', e.target.value)}
                  >
                    <option value="">Any</option>
                    <option value="Owner">Owner</option>
                    <option value="Builder">Builder</option>
                    <option value="Dealer">Dealer</option>
                  </select>
                </Col>
                <Col md={3} className="mb-3">
                  <label className="form-label">Available For</label>
                  <select 
                    className="form-select"
                    value={searchFilters.availableFor}
                    onChange={(e) => handleFilterChange('availableFor', e.target.value)}
                  >
                    <option value="">Any</option>
                    <option value="Family">Family</option>
                    <option value="Single Men">Single Men</option>
                    <option value="Single Women">Single Women</option>
                    <option value="Company Lease">Company Lease</option>
                  </select>
                </Col>
                <Col md={3} className="mb-3 d-flex align-items-end">
                  <Button 
                    variant="primary" 
                    className="w-100"
                    onClick={handleSearch}
                    type="button"
                  >
                    🔍 Search Properties
                  </Button>
                </Col>
              </Row>
            </form>
            <div className="text-center mt-3">
              <Button variant="outline-secondary" size="sm" disabled>
                Advanced Filters
              </Button>
              <Button 
                variant="link" 
                size="sm" 
                className="ms-2"
                onClick={handleClearFilters}
              >
                Clear All Filters
              </Button>
            </div>
            
            {/* Show active filters */}
            {Object.entries(searchFilters).some(([key, value]) => value !== '') && (
              <div className="mt-3">
                <small className="text-muted">Active filters: </small>
                {Object.entries(searchFilters).map(([key, value]) => 
                  value !== '' && (
                    <Badge 
                      key={key} 
                      bg="primary" 
                      className="me-1"
                    >
                      {key}: {value}
                      <Button
                        variant="link"
                        size="sm"
                        className="text-white p-0 ms-1"
                        style={{ textDecoration: 'none', fontSize: '12px' }}
                        onClick={() => handleFilterChange(key, '')}
                      >
                        ×
                      </Button>
                    </Badge>
                  )
                )}
              </div>
            )}
          </Card.Body>
        </Card>
      </Container>

      {/* Sample Properties Gallery */}
      <Container className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Featured Properties</h2>
          <Button as={Link} to="/listings" variant="outline-primary">
            View All Properties
          </Button>
        </div>
        <Row>
          {sampleProperties.map((property) => (
            <Col key={property.id} lg={3} md={6} className="mb-4">
              <Card className="property-card h-100">
                <div className="property-image-container">
                  <Card.Img 
                    variant="top" 
                    src={property.image} 
                    alt={property.title}
                    className="property-image"
                    onError={(e) => {
                      e.target.src = '/api/placeholder/300/200';
                    }}
                  />
                  {property.verified && (
                    <Badge bg="success" className="verified-badge">
                      ✓ VERIFIED
                    </Badge>
                  )}
                  <div className="property-overlay">
                    <Button variant="light" size="sm" className="heart-btn">
                      ❤️
                    </Button>
                  </div>
                </div>
                <Card.Body className="d-flex flex-column">
                  <div className="mb-2">
                    <small className="text-muted">{property.postedBy} • {property.postedTime}</small>
                  </div>
                  <Card.Title className="property-title">{property.title}</Card.Title>
                  <Card.Text className="property-location text-muted mb-2">
                    {property.bedrooms} BHK • {property.bathrooms} Bath • {property.area}
                  </Card.Text>
                  <Card.Text className="property-location text-muted mb-2">
                    {property.location}
                  </Card.Text>
                  <div className="property-highlights mb-3">
                    {property.highlights.map((highlight, index) => (
                      <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                        {highlight}
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-auto">
                    <div className="property-price mb-2">
                      <strong className="text-primary fs-5">{property.price}</strong>
                      <br />
                      <small className="text-muted">+ Deposit {property.deposit}</small>
                    </div>
                    <div className="d-grid gap-2">
                      <Button variant="outline-primary" size="sm">
                        View Details
                      </Button>
                      <Button variant="primary" size="sm">
                        Contact Owner
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Features Section */}
      <Container className="mb-5">
        <h2 className="text-center mb-5">Why Choose House Rental Finder?</h2>
        <Row>
          {features.map((feature, index) => (
            <Col key={index} lg={4} md={6} className="mb-4">
              <Card className="h-100 feature-card text-center">
                <Card.Body>
                  <div className="feature-icon mb-3">{feature.icon}</div>
                  <Card.Title>{feature.title}</Card.Title>
                  <Card.Text>{feature.description}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* How It Works */}
      <div className="how-it-works bg-light py-5 mb-5">
        <Container>
          <h2 className="text-center mb-5">How It Works</h2>
          <Row className="text-center">
            <Col md={4} className="mb-4">
              <div className="step-number mb-3">1</div>
              <h4>Search & Filter</h4>
              <p>Find properties by location, price, bedrooms, and more</p>
            </Col>
            <Col md={4} className="mb-4">
              <div className="step-number mb-3">2</div>
              <h4>View Details</h4>
              <p>See photos, descriptions, and contact information</p>
            </Col>
            <Col md={4} className="mb-4">
              <div className="step-number mb-3">3</div>
              <h4>Contact & Visit</h4>
              <p>Get directions and schedule a visit with the owner</p>
            </Col>
          </Row>
        </Container>
      </div>

      {/* CTA Section */}
      <Container className="text-center mb-5">
        <Card className="cta-card">
          <Card.Body className="py-5">
            <h3 className="mb-3">Ready to Find Your Home?</h3>
            <p className="mb-4">
              Join thousands of users who have found their perfect rental through our platform
            </p>
            {!user ? (
              <>
                <Button as={Link} to="/register" variant="primary" size="lg" className="me-3">
                  Create Account
                </Button>
                <Button as={Link} to="/login" variant="outline-light" size="lg">
                  Login
                </Button>
              </>
            ) : (
              <Button as={Link} to="/listings" variant="primary" size="lg">
                Browse Properties
              </Button>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default HomePage;