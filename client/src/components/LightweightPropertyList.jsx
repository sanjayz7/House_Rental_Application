import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// Sample properties data - optimized for performance
// Note: For testing, the first property will be assigned to any logged-in owner
const SAMPLE_PROPERTIES = [
  {
    id: 1,
    title: "Luxury 3 BHK Apartment",
    location: "Chennai, Tamil Nadu",
    address: "Adyar, Chennai",
    price: 28000,
    area: "1,350 sqft",
    bedrooms: 3,
    bathrooms: 2,
    imageUrl: "/sample-properties/BedRoom.jpg",
    verified: true,
    furnished: "Fully Furnished",
    postedBy: "Owner",
    highlights: ["Premium Furnishing", "Security", "Power Backup", "Gym"],
    description: "Stunning 3 BHK apartment with premium furnishing and modern amenities",
    contact_number: "+91 9876543210",
    owner_id: 1 // This will be dynamically assigned to logged-in owner for testing
  },
  {
    id: 2,
    title: "Beautiful Villa with Garden",
    location: "Coimbatore, Tamil Nadu",
    address: "Race Course, Coimbatore",
    price: 45000,
    area: "2,800 sqft",
    bedrooms: 4,
    bathrooms: 3,
    imageUrl: "/sample-properties/Front_View.jpg",
    verified: true,
    furnished: "Semi-Furnished",
    postedBy: "Owner",
    highlights: ["Garden View", "Car Parking", "Spacious Hall"],
    description: "Elegant villa with beautiful front view and spacious rooms",
    contact_number: "+91 9876543211",
    owner_id: 2 // This should match the actual owner's user ID from database
  },
  {
    id: 3,
    title: "Modern Kitchen & Dining Space",
    location: "Madurai, Tamil Nadu",
    address: "Anna Nagar, Madurai",
    price: 18000,
    area: "950 sqft",
    bedrooms: 2,
    bathrooms: 1,
    imageUrl: "/sample-properties/Kitchen.jpg",
    verified: true,
    furnished: "Semi-Furnished",
    postedBy: "Owner",
    highlights: ["Modern Kitchen", "Dining Area", "Natural Light"],
    description: "Cozy home with modern kitchen, perfect for small families",
    contact_number: "+91 9876543212",
    owner_id: 3 // This should match the actual owner's user ID from database
  },
  {
    id: 4,
    title: "Spacious Balcony Home",
    location: "Salem, Tamil Nadu",
    address: "Fairlands, Salem",
    price: 22000,
    area: "1,100 sqft",
    bedrooms: 2,
    bathrooms: 2,
    imageUrl: "/sample-properties/Balcony.jpg",
    verified: true,
    furnished: "Unfurnished",
    postedBy: "Owner",
    highlights: ["Balcony View", "Cross Ventilation", "Parking"],
    description: "Beautiful home with spacious balcony and great city views",
    contact_number: "+91 9876543213",
    owner_id: 4 // This should match the actual owner's user ID from database
  },
  {
    id: 5,
    title: "Elegant Hall & Living Space",
    location: "Trichy, Tamil Nadu",
    address: "Cantonment, Trichy",
    price: 20000,
    area: "1,200 sqft",
    bedrooms: 3,
    bathrooms: 2,
    imageUrl: "/sample-properties/Hall.jpg",
    verified: true,
    furnished: "Partially Furnished",
    postedBy: "Owner",
    highlights: ["Spacious Hall", "Wooden Flooring", "Central Location"],
    description: "Spacious and elegant living space with beautiful interiors",
    contact_number: "+91 9876543214",
    owner_id: 5 // This should match the actual owner's user ID from database
  },
  {
    id: 6,
    title: "Premium Master Suite",
    location: "Erode, Tamil Nadu",
    address: "Perundurai Road, Erode",
    price: 16000,
    area: "900 sqft",
    bedrooms: 2,
    bathrooms: 2,
    imageUrl: "/sample-properties/BathRoom.jpg",
    verified: false,
    furnished: "Furnished",
    postedBy: "Owner",
    highlights: ["Premium Fixtures", "Master Bath", "Modern Design"],
    description: "Modern home with premium bathroom fixtures",
    contact_number: "+91 9876543215",
    owner_id: 6 // This should match the actual owner's user ID from database
  }
];

// Lightweight property card component
const PropertyCard = React.memo(({ property, onContact, onPurchase, isFavorited, onFavorite, isOwnedByUser }) => (
  <div className="col-md-4 col-sm-6 mb-4">
    <div className="card h-100 shadow-sm">
      <div className="position-relative">
        <img 
          src={property.imageUrl} 
          className="card-img-top" 
          alt={property.title}
          style={{ height: '200px', objectFit: 'cover' }}
          loading="lazy"
        />
        {property.verified && (
          <span className="badge bg-success position-absolute top-0 end-0 m-2">
            <i className="bi bi-check-circle"></i> Verified
          </span>
        )}
        {isOwnedByUser && (
          <span className="badge bg-primary position-absolute" style={{ top: '40px', right: '8px' }}>
            <i className="bi bi-person-check"></i> Your Property
          </span>
        )}
        <button 
          className={`btn btn-sm position-absolute top-0 start-0 m-2 ${isFavorited ? 'btn-danger' : 'btn-outline-light'}`}
          onClick={() => onFavorite(property)}
        >
          <i className={`bi bi-heart${isFavorited ? '-fill' : ''}`}></i>
        </button>
      </div>
      
      <div className="card-body d-flex flex-column">
        <h6 className="card-title text-truncate">{property.title}</h6>
        <p className="card-text text-muted small mb-2">
          <i className="bi bi-geo-alt"></i> {property.address}
        </p>
        
        <div className="d-flex justify-content-between mb-2">
          <span className="text-primary fw-bold">₹{property.price.toLocaleString()}/month</span>
          <small className="text-muted">{property.area}</small>
        </div>
        
        <div className="d-flex gap-2 mb-2">
          <small className="badge bg-light text-dark">
            <i className="bi bi-house"></i> {property.bedrooms} BHK
          </small>
          <small className="badge bg-light text-dark">
            <i className="bi bi-droplet"></i> {property.bathrooms} Bath
          </small>
          <small className="badge bg-light text-dark">{property.furnished}</small>
        </div>
        
        <div className="mt-auto">
          <div className="btn-group w-100" role="group">
            <button className="btn btn-outline-primary btn-sm" onClick={() => onContact(property)}>
              <i className="bi bi-telephone"></i>
            </button>
            <button className="btn btn-primary btn-sm flex-fill" onClick={() => onPurchase(property)}>
              Request
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
));

// Lightweight search filters
const SearchFilters = React.memo(({ filters, onFilterChange, onSearch }) => {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [location, setLocation] = useState(filters.location || '');
  const [priceRange, setPriceRange] = useState(filters.priceRange || [10000, 50000]);
  const [bedrooms, setBedrooms] = useState(filters.bedrooms || '');
  
  const cities = ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Trichy', 'Erode'];
  
  const handleSearch = useCallback(() => {
    onFilterChange({
      search: searchTerm,
      location,
      priceRange,
      bedrooms
    });
  }, [searchTerm, location, priceRange, bedrooms, onFilterChange]);
  
  return (
    <div className="card mb-4">
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search properties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>
          
          <div className="col-md-3">
            <select 
              className="form-select" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="">All Cities</option>
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
          
          <div className="col-md-2">
            <select 
              className="form-select" 
              value={bedrooms} 
              onChange={(e) => setBedrooms(e.target.value)}
            >
              <option value="">Any BHK</option>
              <option value="1">1 BHK</option>
              <option value="2">2 BHK</option>
              <option value="3">3 BHK</option>
              <option value="4+">4+ BHK</option>
            </select>
          </div>
          
          <div className="col-md-3">
            <button className="btn btn-primary w-100" onClick={handleSearch}>
              <i className="bi bi-search"></i> Search
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

const LightweightPropertyList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Lightweight state management
  const [filters, setFilters] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const ITEMS_PER_PAGE = 6;
  
  // Memoized filtered properties for performance
  const filteredProperties = useMemo(() => {
    let result = [...SAMPLE_PROPERTIES]; // Create a copy to avoid mutating original
    
    // For testing: If user is an owner, assign the first few properties to them
    if (user && user.role === 'owner') {
      const currentOwnerId = Number(user.userId || user.id);
      // Assign first two properties to the logged-in owner for testing
      result[0] = { ...result[0], owner_id: currentOwnerId };
      result[1] = { ...result[1], owner_id: currentOwnerId };
      
      console.log('🏠 Owner Properties Debug:');
      console.log('Current Owner ID:', currentOwnerId);
      console.log('Properties assigned to owner:', [result[0], result[1]]);
    }
    
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(prop => 
        prop.title.toLowerCase().includes(search) ||
        prop.location.toLowerCase().includes(search) ||
        prop.description.toLowerCase().includes(search)
      );
    }
    
    if (filters.location) {
      result = result.filter(prop => 
        prop.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    
    if (filters.bedrooms && filters.bedrooms !== '4+') {
      result = result.filter(prop => prop.bedrooms === parseInt(filters.bedrooms));
    } else if (filters.bedrooms === '4+') {
      result = result.filter(prop => prop.bedrooms >= 4);
    }
    
    if (filters.priceRange) {
      const [min, max] = filters.priceRange;
      result = result.filter(prop => prop.price >= min && prop.price <= max);
    }
    
    return result;
  }, [filters]);
  
  // Paginated properties
  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProperties.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProperties, currentPage]);
  
  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE);
  
  // Event handlers
  const handleFilterChange = useCallback((newFilters) => {
    setLoading(true);
    setFilters(newFilters);
    setCurrentPage(1);
    
    // Simulate loading for better UX
    setTimeout(() => setLoading(false), 300);
  }, []);
  
  const handleFavorite = useCallback((property) => {
    setFavorites(prev => 
      prev.includes(property.id) 
        ? prev.filter(id => id !== property.id)
        : [...prev, property.id]
    );
    toast.success(
      favorites.includes(property.id) ? 'Removed from favorites' : 'Added to favorites'
    );
  }, [favorites]);
  
  const handleContact = useCallback((property) => {
    window.open(`tel:${property.contact_number}`, '_self');
    toast.success('Opening phone app...');
  }, []);
  
  const handlePurchase = useCallback((property) => {
    if (!user) {
      toast.error('Please login to make a purchase request');
      return;
    }
    
    if (user.role !== 'user') {
      toast.error('Only users can make purchase requests');
      return;
    }
    
    // Create purchase request with proper owner targeting
    const purchase = {
      id: `purchase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      property: {
        id: property.id,
        title: property.title,
        price: property.price,
        address: property.address,
        owner_id: property.owner_id // Include owner_id for routing
      },
      buyer: {
        userId: user.userId || user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    
    // Save purchase to localStorage
    const purchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    purchases.unshift(purchase);
    localStorage.setItem('purchases', JSON.stringify(purchases));
    
    // Create notification specifically for the property owner
    const ownerNotification = {
      id: `owner_notif_${Date.now()}`,
      title: '🏠 New Purchase Request',
      message: `${user.name} wants to rent your property "${property.title}"`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'purchase_request',
      purchaseId: purchase.id,
      targetOwnerId: property.owner_id, // Target specific owner
      fromUserId: user.userId || user.id,
      propertyId: property.id
    };
    
    // Save owner-specific notification
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    notifications.unshift(ownerNotification);
    localStorage.setItem('notifications', JSON.stringify(notifications));
    
    // Also create a user notification for confirmation
    const userNotification = {
      id: `user_notif_${Date.now()}`,
      title: '✅ Request Submitted',
      message: `Your rental request for "${property.title}" has been sent to the owner`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'request_sent',
      purchaseId: purchase.id,
      targetUserId: user.userId || user.id,
      propertyId: property.id
    };
    
    notifications.unshift(userNotification);
    localStorage.setItem('notifications', JSON.stringify(notifications));
    
    toast.success('🏠 Rental request sent to property owner!');
  }, [user]);
  
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  
  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <h2 className="text-primary">Browse Properties</h2>
          <p className="text-muted">Find your perfect rental home from our verified listings</p>
        </div>
      </div>
      
      {/* Search Filters */}
      <SearchFilters 
        filters={filters} 
        onFilterChange={handleFilterChange}
        onSearch={handleFilterChange}
      />
      
      {/* Results Header */}
      <div className="row mb-3">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <strong>
                {loading ? 'Loading...' : `${filteredProperties.length} properties found`}
              </strong>
              {Object.keys(filters).length > 0 && (
                <small className="text-muted ms-2">
                  ({Object.keys(filters).filter(k => filters[k] && filters[k] !== '').length} filters active)
                </small>
              )}
            </div>
            {Object.keys(filters).length > 0 && (
              <button 
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  setFilters({});
                  setCurrentPage(1);
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Properties Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          <div className="row">
            {paginatedProperties.length === 0 ? (
              <div className="col text-center py-5">
                <div className="text-muted">
                  <i className="bi bi-house-x" style={{ fontSize: '3rem' }}></i>
                  <h4 className="mt-3">No properties found</h4>
                  <p>Try adjusting your search criteria</p>
                </div>
              </div>
            ) : (
              paginatedProperties.map(property => {
                const currentUserId = Number(user?.userId || user?.id);
                const isOwnedByUser = user?.role === 'owner' && Number(property.owner_id) === currentUserId;
                
                return (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onContact={handleContact}
                    onPurchase={handlePurchase}
                    onFavorite={handleFavorite}
                    isFavorited={favorites.includes(property.id)}
                    isOwnedByUser={isOwnedByUser}
                  />
                );
              })
            )}
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="mt-4">
              <ul className="pagination justify-content-center">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <button 
                    className="page-link" 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                </li>
                
                {[...Array(totalPages)].map((_, i) => (
                  <li key={i + 1} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                    <button 
                      className="page-link" 
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </button>
                  </li>
                ))}
                
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <button 
                    className="page-link" 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default LightweightPropertyList;