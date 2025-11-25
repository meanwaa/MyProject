import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';
import { AnimatePresence } from 'framer-motion'; 

// Auth components
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import VerifyEmail from './components/auth/VerifyEmail';


// Common components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PrivateRoute from './components/common/PrivateRoute';
import AnimatedPage from './components/common/AnimatedPage';


// User components
import UserDashboard from './components/user/UserDashboard';
import BookingForm from './components/user/BookingForm';
import MyBookings from './components/user/MyBookings';
import MyContracts from './components/user/MyContracts';
import MyProfile from './components/user/MyProfile';
import ChangePassword from './components/user/ChangePassword';
import CarCatalog from './components/user/CarCatalog';


// Admin components
import AdminDashboard from './components/admin/AdminDashboard';
import BookingManagement from './components/admin/BookingManagement';
import ContractManagement from './components/admin/ContractManagement';
import VehicleManagement from './components/admin/VehicleManagement';
import VehicleTypeManagement from './components/admin/VehicleTypeManagement';
import PriceListManagement from './components/admin/PriceListManagement';
import CustomerManagement from './components/admin/CustomerManagement';
import Reports from './components/admin/Reports';
import PaymentManagement from './components/admin/PaymentManagement';


import { authService } from './services/authService';

const theme = createTheme({
  palette: {
    primary: { main: '#4318FF', light: '#6AD2FF', dark: '#2B3674' },
    secondary: { main: '#A3AED0' },
    background: { default: '#F4F7FE', paper: '#FFFFFF' },
    text: { primary: '#1B2559', secondary: '#A3AED0' },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Roboto", "Helvetica", "Arial", sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: '12px' } } },
    MuiPaper: { styleOverrides: { root: { borderRadius: '20px' } } },
  },
});


const MainLayout = () => {
  const location = useLocation();

  const homePaths = ['/user/dashboard','/'];

  const showFooter = homePaths.includes(location.pathname);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Navbar luôn hiển thị */}
      <Navbar />
      
      {/* Nội dung chính */}
      <Box component="main" sx={{ flexGrow: 1, position: 'relative' }}>
         <AnimatedRoutes />
      </Box>

      {/* Chỉ hiển thị Footer nếu đang ở Trang chủ */}
      {showFooter && <Footer />}
    </Box>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public routes */}
        <Route path="/login" element={<AnimatedPage><Login /></AnimatedPage>} />
        <Route path="/register" element={<AnimatedPage><Register /></AnimatedPage>} />
        <Route path="/verify-email" element={<AnimatedPage><VerifyEmail /></AnimatedPage>} />
        <Route path="/change-password" element={<AnimatedPage><ChangePassword /></AnimatedPage>} />

        {/* User routes */}
        <Route path="/user/dashboard" element={<PrivateRoute><AnimatedPage><UserDashboard /></AnimatedPage></PrivateRoute>} />
        <Route path="/user/booking" element={<PrivateRoute><AnimatedPage><BookingForm /></AnimatedPage></PrivateRoute>} />
        <Route path="/user/my-bookings" element={<PrivateRoute><AnimatedPage><MyBookings /></AnimatedPage></PrivateRoute>} />
        <Route path="/user/my-contracts" element={<PrivateRoute><AnimatedPage><MyContracts /></AnimatedPage></PrivateRoute>} />
        <Route path="/user/profile" element={<PrivateRoute><AnimatedPage><MyProfile /></AnimatedPage></PrivateRoute>} />
        <Route path="/user/change-password" element={<PrivateRoute><AnimatedPage><ChangePassword /></AnimatedPage></PrivateRoute>} />
        <Route path="/catalog" element={<PrivateRoute><AnimatedPage><CarCatalog /></AnimatedPage></PrivateRoute>} />

        {/* Admin routes */}
        <Route path="/admin/dashboard" element={<PrivateRoute requireAdmin={true}><AnimatedPage><AdminDashboard /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/bookings" element={<PrivateRoute requireAdmin={true}><AnimatedPage><BookingManagement /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/contracts" element={<PrivateRoute requireAdmin={true}><AnimatedPage><ContractManagement /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/vehicles" element={<PrivateRoute requireAdmin={true}><AnimatedPage><VehicleManagement /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/vehicle-types" element={<PrivateRoute requireAdmin={true}><AnimatedPage><VehicleTypeManagement /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/price-lists" element={<PrivateRoute requireAdmin={true}><AnimatedPage><PriceListManagement /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/customers" element={<PrivateRoute requireAdmin={true}><AnimatedPage><CustomerManagement /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/reports" element={<PrivateRoute requireAdmin={true}><AnimatedPage><Reports /></AnimatedPage></PrivateRoute>} />
        <Route path="/admin/payments" element={<PrivateRoute requireAdmin={true}><AnimatedPage><PaymentManagement /></AnimatedPage></PrivateRoute>} />

        {/* Default redirect */}
        <Route path="/" element={
            authService.isAuthenticated() ? (
              authService.isAdmin() ? <Navigate to="/admin/dashboard" /> : <Navigate to="/user/dashboard" />
            ) : (
              <Navigate to="/login" />
            )
        } />
      </Routes>
    </AnimatePresence>
  );
};

// 4. APP COMPONENT
function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {/* Gọi MainLayout thay vì viết trực tiếp Navbar/Footer ở đây */}
        <MainLayout />
      </Router>
    </ThemeProvider>
  );
}

export default App;