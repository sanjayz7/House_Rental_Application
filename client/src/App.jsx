import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import modernTheme from './theme/modernTheme';
import EnhancedNavbar from './components/enhanced/EnhancedNavbar';
import LightweightNavbar from './components/LightweightNavbar';
import EnhancedHomePage from './components/enhanced/EnhancedHomePage';
import LightweightHomePage from './components/LightweightHomePage';
import EnhancedShowList from './components/enhanced/EnhancedShowList';
import LightweightPropertyList from './components/LightweightPropertyList';
import ShowForm from './components/ShowForm';
import ShowDetails from './components/ShowDetails';
import Favorites from './components/Favorites';
import Login from './components/Login';
import Register from './components/Register';
import OwnerListings from './components/OwnerListings';
import AdminDashboard from './components/AdminDashboard';
import SimpleAdminDashboard from './components/SimpleAdminDashboard';
import OwnerPurchaseDashboard from './components/OwnerPurchaseDashboard';
import SimpleUserDashboard from './components/SimpleUserDashboard';
import LightweightAdminDashboard from './components/LightweightAdminDashboard';
import LightweightOwnerDashboard from './components/LightweightOwnerDashboard';
import LightweightFavorites from './components/LightweightFavorites';
import LightweightUserManagement from './components/LightweightUserManagement';
import HouseOwnerLogin from './components/HouseOwnerLogin';
import HouseOwnerRegister from './components/HouseOwnerRegister';
import HouseOwnerAddListing from './components/HouseOwnerAddListing';
import UserLogin from './components/UserLogin';
import UserRegister from './components/UserRegister';
import AdminLogin from './components/AdminLogin';
import AdminRegister from './components/AdminRegister';
import { useAuth } from './context/AuthContext';

function App() {
  const { user } = useAuth();
  return (
    <ThemeProvider theme={modernTheme}>
      <CssBaseline />
      <div className="App">
        <LightweightNavbar />
        <Routes>
        <Route path="/" element={<LightweightHomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/listings" element={<LightweightPropertyList />} />
        <Route path="/show/new" element={<ShowForm />} />
        <Route path="/show/edit/:id" element={<ShowForm />} />
        <Route path="/show/:id" element={<ShowDetails />} />
        <Route path="/favorites" element={user?.role === 'user' ? <LightweightFavorites /> : <Login />} />
        <Route path="/owner/listings" element={user?.role === 'owner' ? <OwnerListings /> : <Login />} />
        <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Login />} />
        
        {/* House Owner Routes */}
        <Route path="/owner-login" element={<HouseOwnerLogin />} />
        <Route path="/owner-register" element={<HouseOwnerRegister />} />
        <Route path="/owner-dashboard" element={user?.role === 'owner' ? <LightweightOwnerDashboard /> : <HouseOwnerLogin />} />
        <Route path="/owner-add-listing" element={user?.role === 'owner' ? <HouseOwnerAddListing /> : <HouseOwnerLogin />} />
        
        {/* User Routes */}
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/user-register" element={<UserRegister />} />
        <Route path="/user-dashboard" element={user?.role === 'user' ? <SimpleUserDashboard /> : <UserLogin />} />
        
        {/* Admin Routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        <Route path="/admin-dashboard" element={user?.role === 'admin' ? <LightweightAdminDashboard /> : <AdminLogin />} />
        <Route path="/admin/users" element={user?.role === 'admin' ? <LightweightUserManagement /> : <AdminLogin />} />
        </Routes>
        <footer className="text-center py-4 mt-5 bg-light">
          <p>&copy; {new Date().getFullYear()} House Rental Finder</p>
        </footer>
      </div>
      
      {/* React Hot Toast for notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            color: '#374151',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            borderRadius: '12px',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
          },
          success: {
            iconTheme: {
              primary: '#43e97b',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ff6b6b',
              secondary: '#ffffff',
            },
          },
        }}
      />
    </ThemeProvider>
  );
}

export default App;