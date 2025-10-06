import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const LightweightFavorites = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sample properties that users might favorite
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
      owner_id: "owner1"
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
      owner_id: "owner2"
    }
  ];

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    setLoading(true);
    // Get favorite property IDs from localStorage
    const favoriteIds = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    // Filter properties that are in favorites
    const favoriteProperties = SAMPLE_PROPERTIES.filter(property => 
      favoriteIds.includes(property.id)
    );
    
    setFavorites(favoriteProperties);
    setLoading(false);
  };

  const removeFavorite = (propertyId) => {
    // Get current favorites
    const favoriteIds = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    // Remove the property ID
    const updatedFavorites = favoriteIds.filter(id => id !== propertyId);
    
    // Update localStorage
    localStorage.setItem('favorites', JSON.stringify(updatedFavorites));
    
    // Update state
    const updatedProperties = favorites.filter(property => property.id !== propertyId);
    setFavorites(updatedProperties);
    
    toast.success('Property removed from favorites');
  };

  const handleContact = (property) => {
    window.open(`tel:${property.contact_number}`, '_self');
    toast.success('Opening phone app...');
  };

  const handleViewProperty = (propertyId) => {
    navigate(`/show/${propertyId}`);
  };

  if (user?.role !== 'user') {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">Access denied. User privileges required.</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row mb-4">
        <div className="col">
          <h2 className="text-primary">
            <i className="bi bi-heart-fill me-2"></i>
            My Favorite Properties
          </h2>
          <p className="text-muted">Properties you've saved for later viewing</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : favorites.length === 0 ? (
        <div className="text-center py-5">
          <div className="text-muted">
            <i className="bi bi-heart" style={{ fontSize: '3rem' }}></i>
            <h4 className="mt-3">No favorites yet</h4>
            <p>Start browsing properties and add your favorites by clicking the heart icon</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/listings')}
            >
              <i className="bi bi-search me-1"></i>
              Browse Properties
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="row mb-3">
            <div className="col">
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">
                  {favorites.length} favorite{favorites.length !== 1 ? 's' : ''}
                </span>
                <button 
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => navigate('/listings')}
                >
                  <i className="bi bi-plus me-1"></i>
                  Add More
                </button>
              </div>
            </div>
          </div>

          <div className="row">
            {favorites.map(property => (
              <div key={property.id} className="col-md-6 col-lg-4 mb-4">
                <div className="card h-100 shadow-sm">
                  <div className="position-relative">
                    <img 
                      src={property.imageUrl} 
                      className="card-img-top" 
                      alt={property.title}
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                    {property.verified && (
                      <span className="badge bg-success position-absolute top-0 end-0 m-2">
                        <i className="bi bi-check-circle"></i> Verified
                      </span>
                    )}
                    <button 
                      className="btn btn-danger btn-sm position-absolute top-0 start-0 m-2"
                      onClick={() => removeFavorite(property.id)}
                      title="Remove from favorites"
                    >
                      <i className="bi bi-heart-fill"></i>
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
                    
                    <div className="d-flex gap-2 mb-3">
                      <small className="badge bg-light text-dark">
                        <i className="bi bi-house"></i> {property.bedrooms} BHK
                      </small>
                      <small className="badge bg-light text-dark">
                        <i className="bi bi-droplet"></i> {property.bathrooms} Bath
                      </small>
                      <small className="badge bg-light text-dark">{property.furnished}</small>
                    </div>
                    
                    <p className="card-text text-muted small flex-grow-1">
                      {property.description.substring(0, 100)}...
                    </p>
                    
                    <div className="mt-auto">
                      <div className="btn-group w-100" role="group">
                        <button 
                          className="btn btn-outline-primary btn-sm" 
                          onClick={() => handleContact(property)}
                        >
                          <i className="bi bi-telephone"></i>
                        </button>
                        <button 
                          className="btn btn-primary btn-sm flex-fill"
                          onClick={() => handleViewProperty(property.id)}
                        >
                          <i className="bi bi-eye me-1"></i>
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LightweightFavorites;