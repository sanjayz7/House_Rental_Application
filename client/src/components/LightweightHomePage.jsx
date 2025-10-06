import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LightweightHomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quickSearch, setQuickSearch] = useState({
    city: '',
    bedrooms: '',
    budget: ''
  });

  const featuredProperties = [
    {
      id: 1,
      title: "Luxury 3 BHK Apartment",
      location: "Chennai",
      price: "₹28,000/month",
      image: "/sample-properties/BedRoom.jpg",
      bedrooms: 3,
      bathrooms: 2,
      area: "1,350 sqft"
    },
    {
      id: 2,
      title: "Beautiful Villa with Garden",
      location: "Coimbatore",
      price: "₹45,000/month",
      image: "/sample-properties/Front_View.jpg",
      bedrooms: 4,
      bathrooms: 3,
      area: "2,800 sqft"
    },
    {
      id: 3,
      title: "Modern Kitchen & Dining",
      location: "Madurai",
      price: "₹18,000/month",
      image: "/sample-properties/Kitchen.jpg",
      bedrooms: 2,
      bathrooms: 1,
      area: "950 sqft"
    }
  ];

  const handleQuickSearch = () => {
    const searchParams = new URLSearchParams();
    
    if (quickSearch.city) {
      searchParams.set('location', quickSearch.city);
    }
    if (quickSearch.bedrooms) {
      searchParams.set('bedrooms', quickSearch.bedrooms);
    }
    if (quickSearch.budget) {
      const budgetRanges = {
        'Under ₹15K': [5000, 15000],
        '₹15K - ₹30K': [15000, 30000],
        '₹30K - ₹50K': [30000, 50000],
        '₹50K+': [50000, 200000]
      };
      const range = budgetRanges[quickSearch.budget];
      if (range) {
        searchParams.set('minPrice', range[0]);
        searchParams.set('maxPrice', range[1]);
      }
    }
    
    navigate(`/listings${searchParams.toString() ? '?' + searchParams.toString() : ''}`);
  };

  return (
    <div className="min-vh-100">
      {/* Hero Section */}
      <div className="bg-primary text-white py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4">
                Find Your Perfect <span className="text-warning">Home</span>
              </h1>
              <p className="lead mb-4">
                Discover thousands of verified rental properties across Tamil Nadu. 
                From cozy apartments to luxury villas, find your ideal home today.
              </p>
              <div className="d-flex gap-3">
                <Link to="/listings" className="btn btn-warning btn-lg">
                  <i className="bi bi-search"></i> Browse Properties
                </Link>
                {!user && (
                  <Link to="/register" className="btn btn-outline-light btn-lg">
                    Get Started
                  </Link>
                )}
              </div>
            </div>
            <div className="col-lg-6 text-center">
              <img 
                src="/sample-properties/BedRoom.jpg" 
                alt="Beautiful Home" 
                className="img-fluid rounded shadow-lg"
                style={{ maxHeight: '400px', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Search Section */}
      <div className="py-5 bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="card shadow">
                <div className="card-body">
                  <h5 className="card-title text-center mb-4">Quick Search</h5>
                  <div className="row g-3">
                    <div className="col-md-4">
                      <select 
                        className="form-select"
                        value={quickSearch.city}
                        onChange={(e) => setQuickSearch({...quickSearch, city: e.target.value})}
                      >
                        <option value="">Select City</option>
                        <option value="Chennai">Chennai</option>
                        <option value="Coimbatore">Coimbatore</option>
                        <option value="Madurai">Madurai</option>
                        <option value="Salem">Salem</option>
                        <option value="Trichy">Trichy</option>
                        <option value="Erode">Erode</option>
                      </select>
                    </div>
                    <div className="col-md-3">
                      <select 
                        className="form-select"
                        value={quickSearch.bedrooms}
                        onChange={(e) => setQuickSearch({...quickSearch, bedrooms: e.target.value})}
                      >
                        <option value="">Any BHK</option>
                        <option value="1">1 BHK</option>
                        <option value="2">2 BHK</option>
                        <option value="3">3 BHK</option>
                        <option value="4+">4+ BHK</option>
                      </select>
                    </div>
                    <div className="col-md-3">
                      <select 
                        className="form-select"
                        value={quickSearch.budget}
                        onChange={(e) => setQuickSearch({...quickSearch, budget: e.target.value})}
                      >
                        <option value="">Budget</option>
                        <option value="Under ₹15K">Under ₹15K</option>
                        <option value="₹15K - ₹30K">₹15K - ₹30K</option>
                        <option value="₹30K - ₹50K">₹30K - ₹50K</option>
                        <option value="₹50K+">₹50K+</option>
                      </select>
                    </div>
                    <div className="col-md-2">
                      <button 
                        className="btn btn-primary w-100"
                        onClick={handleQuickSearch}
                      >
                        <i className="bi bi-search"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Properties */}
      <div className="py-5">
        <div className="container">
          <h2 className="text-center mb-5">Featured Properties</h2>
          <div className="row">
            {featuredProperties.map(property => (
              <div key={property.id} className="col-lg-4 col-md-6 mb-4">
                <div className="card h-100 shadow-sm">
                  <img 
                    src={property.image} 
                    className="card-img-top" 
                    alt={property.title}
                    style={{ height: '250px', objectFit: 'cover' }}
                  />
                  <div className="card-body">
                    <h5 className="card-title">{property.title}</h5>
                    <p className="card-text text-muted">
                      <i className="bi bi-geo-alt"></i> {property.location}
                    </p>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-primary fw-bold">{property.price}</span>
                      <span className="text-muted">{property.area}</span>
                    </div>
                    <div className="d-flex gap-2 mb-3">
                      <small className="badge bg-light text-dark">
                        {property.bedrooms} BHK
                      </small>
                      <small className="badge bg-light text-dark">
                        {property.bathrooms} Bath
                      </small>
                    </div>
                    <Link to="/listings" className="btn btn-outline-primary w-100">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/listings" className="btn btn-primary btn-lg">
              View All Properties <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-5 bg-light">
        <div className="container">
          <h2 className="text-center mb-5">Why Choose Us?</h2>
          <div className="row">
            <div className="col-md-4 text-center mb-4">
              <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                   style={{ width: '80px', height: '80px' }}>
                <i className="bi bi-shield-check" style={{ fontSize: '2rem' }}></i>
              </div>
              <h4>Verified Properties</h4>
              <p className="text-muted">All properties are verified by our team for authenticity and quality.</p>
            </div>
            <div className="col-md-4 text-center mb-4">
              <div className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                   style={{ width: '80px', height: '80px' }}>
                <i className="bi bi-lightning-charge" style={{ fontSize: '2rem' }}></i>
              </div>
              <h4>Quick & Easy</h4>
              <p className="text-muted">Find and book your perfect home in just a few clicks.</p>
            </div>
            <div className="col-md-4 text-center mb-4">
              <div className="bg-warning text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                   style={{ width: '80px', height: '80px' }}>
                <i className="bi bi-headset" style={{ fontSize: '2rem' }}></i>
              </div>
              <h4>24/7 Support</h4>
              <p className="text-muted">Our support team is always ready to help you find your ideal home.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-5 bg-primary text-white">
        <div className="container">
          <div className="row text-center">
            <div className="col-md-3 mb-4">
              <h2 className="display-4 fw-bold">1000+</h2>
              <p className="mb-0">Properties Listed</p>
            </div>
            <div className="col-md-3 mb-4">
              <h2 className="display-4 fw-bold">500+</h2>
              <p className="mb-0">Happy Customers</p>
            </div>
            <div className="col-md-3 mb-4">
              <h2 className="display-4 fw-bold">50+</h2>
              <p className="mb-0">Cities Covered</p>
            </div>
            <div className="col-md-3 mb-4">
              <h2 className="display-4 fw-bold">24/7</h2>
              <p className="mb-0">Customer Support</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      {!user && (
        <div className="py-5">
          <div className="container text-center">
            <h2 className="mb-4">Ready to Find Your Dream Home?</h2>
            <p className="lead text-muted mb-4">
              Join thousands of satisfied customers who found their perfect rental home through our platform.
            </p>
            <div className="d-flex justify-content-center gap-3">
              <Link to="/register" className="btn btn-primary btn-lg">
                <i className="bi bi-person-plus"></i> Sign Up Now
              </Link>
              <Link to="/listings" className="btn btn-outline-primary btn-lg">
                <i className="bi bi-search"></i> Browse Properties
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LightweightHomePage;