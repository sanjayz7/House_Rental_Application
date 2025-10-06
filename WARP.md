# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

**House Rental Finder** is a full-stack rental property application built with React (frontend) and Node.js/Express (backend) using Oracle Database. The application provides role-based access control with three user types: Users, Property Owners, and Admins.

### Key Features
- **Role-based authentication**: JWT-based system with separate login flows for Users, Owners, and Admins
- **Property management**: Advanced search, filtering, image upload, and GPS-based nearby listings
- **Free purchase system**: Users can "purchase" properties for free (simulation feature)
- **Enhanced image upload**: Multiple image upload with management capabilities
- **Modern UI**: Material-UI components with animations and responsive design
- **Real-time features**: Navigation integration, direct contact, ratings system

## Architecture

### Frontend (React)
- **Location**: `client/` directory
- **Framework**: React 18 with React Router DOM
- **UI Libraries**: 
  - Bootstrap 5.3.6 + React Bootstrap 2.10.9 (legacy)
  - Material-UI (@mui/material) + Emotion (modern, enhanced components)
  - Framer Motion for animations
  - Lucide React for icons
- **State Management**: React Context (AuthContext)
- **Styling**: CSS custom properties, Material-UI theme system, Bootstrap classes
- **Key Components**:
  - `HomePage.jsx` - Landing page with search functionality
  - `ShowList.jsx` - Property listings with filtering
  - Role-specific dashboards: `UserDashboard.jsx`, `HouseOwnerDashboard.jsx`, `AdminDashboard.jsx`
  - Enhanced components in `enhanced/` directory with modern Material-UI

### Backend (Node.js + Express)
- **Location**: `server/` directory
- **Database**: Oracle Database with `oracledb` driver
- **Authentication**: JWT tokens with bcrypt password hashing
- **API Style**: RESTful endpoints with role-based access control
- **Key Controllers**:
  - Authentication endpoints (`/api/auth/*`)
  - Listings management (`/api/listings/*`)
  - Purchases system (`/api/purchases/*`)
  - Image management (`/api/images/*`)

### Database Schema (Oracle)
- **USERS**: User accounts with roles (user/owner/admin)
- **LISTINGS**: Property information with owner details
- **RATINGS**: User reviews and ratings
- **PURCHASES**: Free purchase tracking system
- **IMAGES**: Multiple images per listing support

## Development Commands

### Setup
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies  
cd client
npm install

# Database setup - run schema.sql in Oracle database
# Configure server/.env with database credentials
```

### Development
```bash
# Start backend server (from server directory)
npm start
# Server runs on http://localhost:5000

# Start frontend (from client directory) 
npm start
# Client runs on http://localhost:3000 with proxy to backend

# Test database connection
cd server
node testConnection.js

# Seed sample data
cd server
node seedData.js
```

### Testing
```bash
# Frontend tests
cd client
npm test

# Backend testing
cd server
npm test

# Database testing
cd server
node testConnection.js
```

### Build & Deploy
```bash
# Build frontend for production
cd client
npm run build

# Production build creates optimized files in client/build/
```

## Key Development Patterns

### Authentication Flow
- Separate login pages for each role: `/user-login`, `/owner-login`, `/admin-login`
- JWT stored in localStorage via AuthContext
- Protected routes check user role before rendering components
- Role-based navigation in Navbar component

### API Integration
- Axios configured in `client/src/api.js` with base URL and interceptors
- Error handling with toast notifications (react-hot-toast)
- Loading states managed with skeleton components

### Component Architecture
- **Legacy**: Bootstrap-based components in main `components/` directory
- **Modern**: Material-UI enhanced components in `components/enhanced/`
- Consistent use of React hooks (useState, useEffect, useAuth)
- Animation with Framer Motion for enhanced UX

### Database Operations
- Stored procedures for complex operations
- Connection pooling for performance
- Parameterized queries for security
- Transaction management for data integrity

### Image Management
- Multiple image upload per listing
- Image validation (size, format, dimensions)
- Drag-and-drop interface with preview
- Primary image selection and reordering

## Environment Configuration

### Server (.env)
```env
ORACLE_USER=your_oracle_username
ORACLE_PASSWORD=your_oracle_password  
ORACLE_CONNECT_STRING=localhost:1521/XE
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

### Client (package.json proxy)
- Proxy configured to `http://localhost:5000` for development
- No additional environment variables needed for basic setup

## UI Enhancement Status

The application has been enhanced with modern Material-UI components:

### New Enhanced Components
- `theme/modernTheme.js` - Material-UI theme configuration
- `components/enhanced/PropertyCard.jsx` - Modern property card with animations
- `components/enhanced/SearchFilters.jsx` - Advanced search with collapsible filters
- `components/enhanced/LoadingComponents.jsx` - Skeleton screens and loading states
- `components/enhanced/EnhancedHomePage.jsx` - Modern landing page

### Integration Status
- ThemeProvider and Material-UI theme configured in App.jsx
- React Hot Toast notifications integrated
- Framer Motion animations added throughout
- Modern component library alongside existing Bootstrap components

## Special Features

### Free Purchase System
- Users can "purchase" properties without payment
- Purchase history tracking for users and owners
- Availability management with unit counting
- Located in `FREE_PURCHASE_FEATURE.md` for detailed documentation

### Enhanced Image Upload
- Multiple image support with drag-and-drop
- Image validation and compression recommendations
- Primary image selection and reordering capabilities
- Detailed documentation in `IMPROVED_IMAGE_UPLOAD.md`

### GPS-based Features
- Nearby listings within configurable radius (default 5km)
- Browser geolocation API integration
- Google Maps integration for directions

## Testing & Debugging

### Common Issues
1. **Database Connection**: Use `testConnection.js` to verify Oracle database connectivity
2. **Empty Listings**: Run `seedData.js` to populate sample data
3. **Authentication Issues**: Check JWT_SECRET configuration and token storage
4. **Image Upload**: Verify file size limits and supported formats

### Debug Tools
- `TESTING_BROWSE_LISTINGS.md` - Comprehensive testing guide
- Browser developer tools for frontend debugging
- Server console logs for backend issues
- Database client for direct Oracle queries

## Future Enhancements Roadmap

### Planned Features (from documentation)
1. **Cloud Storage**: AWS S3 integration for image storage
2. **Real-time Features**: WebSocket for live updates
3. **Advanced Analytics**: Property view tracking and insights
4. **Mobile App**: React Native version
5. **Payment Integration**: Actual payment processing for premium features
6. **Admin Analytics**: Comprehensive dashboard with reporting

### Technical Improvements
1. **Performance**: Image lazy loading and CDN integration
2. **Testing**: Comprehensive test suites for frontend and backend
3. **Security**: Enhanced validation and rate limiting
4. **Accessibility**: WCAG compliance improvements
5. **SEO**: Server-side rendering considerations

## Development Team Notes

### Code Style
- Use functional components with hooks over class components
- Consistent naming: camelCase for variables/functions, PascalCase for components
- Material-UI sx prop preferred over styled-components for new components
- Error handling with try-catch blocks and user-friendly messages

### Performance Considerations
- Property cards use skeleton loading for better perceived performance
- Image optimization recommendations provided to users
- Database queries optimized with proper indexing
- Frontend bundle size monitored (currently using both Bootstrap and Material-UI)

### Security Notes
- JWT tokens have expiration handling
- SQL injection prevention through parameterized queries
- File upload validation for security
- Role-based access control enforced on both frontend and backend

This WARP.md should provide sufficient context for future AI instances to work effectively with this House Rental Application codebase.