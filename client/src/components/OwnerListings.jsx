import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Button, Badge, Container } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Listings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // State management
  const [allListings, setAllListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all listings from API
  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const res = await api.get('/listings');
        const listings = (res.data && res.data.items) || res.data || [];
        setAllListings(listings);
        setFilteredListings(listings);
        setError(null);
      } catch (e) {
        console.error('Error fetching listings:', e);
        setError('Failed to load listings');
        setAllListings([]);
        setFilteredListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  // Parse URL search parameters when component mounts or URL changes
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const filtersFromURL = {};
    
    // Extract all search parameters
    for (let [key, value] of searchParams) {
      if (value && value.trim() !== '') {
        filtersFromURL[key] = value;
      }
    }
    
    setFilters(filtersFromURL);
  }, [location.search]);

  // Helper function to safely get string value and normalize it
  const getStringValue = (obj, fields) => {
    for (let field of fields) {
      if (obj[field]) {
        return String(obj[field]).toLowerCase().trim();
      }
    }
    return '';
  };

  // Helper function to safely get numeric value
  const getNumericValue = (obj, field) => {
    const value = obj[field];
    if (value === null || value === undefined || value === '') return 0;
    const num = parseFloat(value);
    return isNaN(num) ? 0 : num;
  };

  // Improved city matching function
  const matchesLocation = (listing, filterLocation) => {
    if (!filterLocation) return true;
    
    const filterCity = filterLocation.toLowerCase().trim();
    
    // Check various address fields
    const addressFields = ['ADDRESS', 'VENUE', 'LOCATION', 'CITY'];
    const addressText = getStringValue(listing, addressFields);
    
    // Direct match or contains match
    if (addressText.includes(filterCity)) {
      return true;
    }
    
    // Check if filter matches any word in address
    const addressWords = addressText.split(/[\s,]+/);
    return addressWords.some(word => word === filterCity);
  };

  // Property type matching function
  const matchesPropertyType = (listing, filterType) => {
    if (!filterType) return true;
    
    const filterTypeNormalized = filterType.toLowerCase();
    const title = getStringValue(listing, ['TITLE']);
    const description = getStringValue(listing, ['DESCRIPTION', 'CATEGORY']);
    
    // Check exact match or contains match
    return title.includes(filterTypeNormalized) || 
           description.includes(filterTypeNormalized) ||
           // Handle specific property type mappings
           (filterType === 'Independent House/Villa' && (title.includes('villa') || title.includes('house') || description.includes('villa') || description.includes('house'))) ||
           (filterType === 'Residential Apartment' && (title.includes('apartment') || description.includes('apartment'))) ||
           (filterType === '1 RK/Studio Apartment' && (title.includes('studio') || title.includes('1 rk') || description.includes('studio') || description.includes('1 rk'))) ||
           (filterType === 'Independent/Builder Floor' && (title.includes('floor') || description.includes('floor')));
  };

  // Budget matching function
  const matchesBudget = (listing, filterBudget) => {
    if (!filterBudget) return true;
    
    const price = getNumericValue(listing, 'PRICE');
    
    if (filterBudget === '100000+') {
      return price >= 100000;
    } else if (filterBudget.includes('-')) {
      const [min, max] = filterBudget.split('-').map(v => parseInt(v.trim()) || 0);
      return price >= min && price <= max;
    }
    return true;
  };

  // Bedroom matching function
  const matchesBedrooms = (listing, filterBedrooms) => {
    if (!filterBedrooms) return true;
    
    // Try to get bedrooms from a dedicated field first
    let bedrooms = getNumericValue(listing, 'BEDROOMS');
    
    // If no dedicated field, try to extract from title or description
    if (bedrooms === 0) {
      const title = getStringValue(listing, ['TITLE']);
      const description = getStringValue(listing, ['DESCRIPTION']);
      const text = `${title} ${description}`;
      
      // Look for patterns like "3 BHK", "2BHK", "3-BHK"
      const bedroomMatch = text.match(/(\d+)\s*[-\s]?bhk/i);
      if (bedroomMatch) {
        bedrooms = parseInt(bedroomMatch[1]);
      }
    }
    
    if (filterBedrooms === '4+') {
      return bedrooms >= 4;
    } else {
      const targetBedrooms = parseInt(filterBedrooms);
      return bedrooms === targetBedrooms;
    }
  };

  // Furnishing matching function
  const matchesFurnishing = (listing, filterFurnishing) => {
    if (!filterFurnishing) return true;
    
    const furnishing = getStringValue(listing, ['FURNISHED', 'FURNISHING']);
    const title = getStringValue(listing, ['TITLE']);
    const description = getStringValue(listing, ['DESCRIPTION']);
    
    const filterFurnishingLower = filterFurnishing.toLowerCase();
    
    return furnishing.includes(filterFurnishingLower) ||
           title.includes(filterFurnishingLower) ||
           description.includes(filterFurnishingLower);
  };

  // Posted by matching function
  const matchesPostedBy = (listing, filterPostedBy) => {
    if (!filterPostedBy) return true;
    
    const postedBy = getStringValue(listing, ['POSTED_BY', 'OWNER_TYPE']);
    const description = getStringValue(listing, ['DESCRIPTION']);
    
    const filterPostedByLower = filterPostedBy.toLowerCase();
    
    return postedBy.includes(filterPostedByLower) ||
           description.includes(filterPostedByLower);
  };

  // Available for matching function
  const matchesAvailableFor = (listing, filterAvailableFor) => {
    if (!filterAvailableFor) return true;
    
    const availableFor = getStringValue(listing, ['AVAILABLE_FOR', 'TENANT_TYPE']);
    const description = getStringValue(listing, ['DESCRIPTION']);
    
    const filterAvailableForLower = filterAvailableFor.toLowerCase();
    
    return availableFor.includes(filterAvailableForLower) ||
           description.includes(filterAvailableForLower);
  };

  // Apply filters to listings when filters or allListings change
  useEffect(() => {
    if (!allListings.length) {
      setFilteredListings([]);
      return;
    }

    console.log('Applying filters:', filters);
    console.log('Total listings before filtering:', allListings.length);

    let filtered = allListings.filter(listing => {
      const matchLocation = matchesLocation(listing, filters.location);
      const matchType = matchesPropertyType(listing, filters.propertyType);
      const matchBudget = matchesBudget(listing, filters.budget);
      const matchBedrooms = matchesBedrooms(listing, filters.bedrooms);
      const matchFurnishing = matchesFurnishing(listing, filters.furnishing);
      const matchPostedBy = matchesPostedBy(listing, filters.postedBy);
      const matchAvailableFor = matchesAvailableFor(listing, filters.availableFor);

      // Debug logging for first few items
      if (allListings.indexOf(listing) < 3) {
        console.log(`Listing ${listing.TITLE}:`, {
          matchLocation,
          matchType,
          matchBudget,
          matchBedrooms,
          matchFurnishing,
          matchPostedBy,
          matchAvailableFor
        });
      }

      return matchLocation && matchType && matchBudget && matchBedrooms && 
             matchFurnishing && matchPostedBy && matchAvailableFor;
    });

    console.log('Filtered listings count:', filtered.length);
    setFilteredListings(filtered);
  }, [filters, allListings]);

  // Remove a specific filter
  const removeFilter = (filterKey) => {
    const newFilters = { ...filters };
    delete newFilters[filterKey];
    setFilters(newFilters);
    
    // Update URL without the removed filter
    const searchParams = new URLSearchParams(newFilters);
    const newURL = `${window.location.pathname}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    window.history.pushState({}, '', newURL);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({});
    window.history.pushState({}, '', window.location.pathname);
  };

  // Format price display
  const formatPrice = (price) => {
    const numPrice = parseInt(price) || 0;
    if (numPrice >= 100000) {
      return `₹${(numPrice / 100000).toFixed(1)} Lac`;
    } else if (numPrice >= 1000) {
      return `₹${(numPrice / 1000).toFixed(0)}K`;
    }
    return `₹${numPrice}`;
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading properties...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="text-center py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Property Listings</h2>
        {user && (
          <Button onClick={() => navigate('/show/new')} variant="primary">
            Add New Listing
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {Object.keys(filters).length > 0 && (
        <Card className="mb-4">
          <Card.Body>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <strong className="me-2">Active Filters:</strong>
              {Object.entries(filters).map(([key, value]) => (
                <Badge 
                  key={key} 
                  bg="primary" 
                  className="d-flex align-items-center gap-1"
                  style={{ fontSize: '0.9em' }}
                >
                  {key}: {value}
                  <Button
                    variant="link"
                    size="sm"
                    className="text-white p-0 border-0"
                    style={{ textDecoration: 'none', fontSize: '14px', lineHeight: 1 }}
                    onClick={() => removeFilter(key)}
                    title={`Remove ${key} filter`}
                  >
                    ×
                  </Button>
                </Badge>
              ))}
              <Button 
                variant="outline-secondary" 
                size="sm" 
                onClick={clearAllFilters}
                className="ms-2"
              >
                Clear All
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Debug Information (remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <Card className="mb-3 bg-light">
          <Card.Body>
            <small>
              <strong>Debug Info:</strong> 
              Total: {allListings.length}, 
              Filtered: {filteredListings.length}, 
              Filters: {JSON.stringify(filters)}
            </small>
          </Card.Body>
        </Card>
      )}

      {/* Results Summary */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className="mb-0 text-muted">
          Showing {filteredListings.length} of {allListings.length} properties
          {Object.keys(filters).length > 0 && ' (filtered)'}
        </p>
        {Object.keys(filters).length === 0 && (
          <Button 
            variant="outline-primary" 
            onClick={() => navigate('/')}
            size="sm"
          >
            🔍 Search Properties
          </Button>
        )}
      </div>

      {/* Listings Display */}
      {filteredListings.length === 0 ? (
        <div className="text-center py-5">
          {Object.keys(filters).length > 0 ? (
            <>
              <h4>No properties match your search criteria</h4>
              <p className="text-muted mb-3">Try adjusting your filters or search with different criteria</p>
              <div className="mb-3">
                <p><strong>Current filters:</strong></p>
                <ul className="list-unstyled">
                  {Object.entries(filters).map(([key, value]) => (
                    <li key={key}><strong>{key}:</strong> {value}</li>
                  ))}
                </ul>
              </div>
              <Button variant="outline-primary" onClick={clearAllFilters} className="me-2">
                Clear Filters
              </Button>
              <Button variant="primary" onClick={() => navigate('/')}>
                New Search
              </Button>
            </>
          ) : (
            <>
              <h4>No properties available</h4>
              <p className="text-muted">Check back later for new listings</p>
            </>
          )}
        </div>
      ) : (
        <Row>
          {filteredListings.map(listing => (
            <Col lg={4} md={6} key={listing.SHOW_ID || listing.LISTING_ID} className="mb-4">
              <Card className="property-card h-100 shadow-sm">
                {listing.IMAGE_URL && (
                  <div className="property-image-container">
                    <Card.Img 
                      variant="top" 
                      src={listing.IMAGE_URL} 
                      alt={listing.TITLE}
                      className="property-image"
                      style={{ height: '200px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = '/api/placeholder/300/200';
                      }}
                    />
                  </div>
                )}
                
                <Card.Body className="d-flex flex-column">
                  <div className="mb-2">
                    <small className="text-muted">
                      {listing.OWNER_NAME || 'Owner'} • Recently posted
                    </small>
                  </div>
                  
                  <Card.Title className="property-title h5">
                    {listing.TITLE}
                  </Card.Title>
                  
                  <Card.Text className="property-location text-muted mb-2">
                    📍 {listing.ADDRESS || listing.VENUE}
                  </Card.Text>
                  
                  {listing.DESCRIPTION && (
                    <Card.Text className="property-description text-muted small">
                      {listing.DESCRIPTION.length > 100 
                        ? `${listing.DESCRIPTION.substring(0, 100)}...` 
                        : listing.DESCRIPTION
                      }
                    </Card.Text>
                  )}
                  
                  <div className="mt-auto">
                    <div className="property-price mb-3">
                      <strong className="text-primary fs-4">
                        {formatPrice(listing.PRICE)}/month
                      </strong>
                    </div>
                    
                    <div className="d-grid gap-2">
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => navigate(`/show/${listing.SHOW_ID || listing.LISTING_ID}`)}
                      >
                        View Details
                      </Button>
                      <Button 
                        variant="primary" 
                        size="sm"
                        onClick={() => {
                          // Add contact functionality here
                          alert('Contact functionality to be implemented');
                        }}
                      >
                        Contact Owner
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Back to Search Button */}
      {filteredListings.length > 0 && (
        <div className="text-center mt-4">
          <Button 
            variant="outline-primary" 
            onClick={() => navigate('/')}
          >
            🔍 Refine Search
          </Button>
        </div>
      )}
    </Container>
  );
};

export default Listings;