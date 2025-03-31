import React from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { ThemeProvider } from "../context/ThemeContext"; // Import the ThemeProvider

import ProtectedRoute from './components/ProtectedRoute';
import AdminProfile from './pages/AdminProfile';
import AdminUsers from './pages/AdminUsers';
import Companies from './pages/Companies';
import CompanyProfile from './pages/CompanyProfile';
import Dashboard from './pages/Dashboard';
import DoorDetails from './pages/DoorDetails';
import Doors from './pages/Doors';
import LoginPage from './pages/LoginPage';
import LogoutPage from './pages/LogoutPage';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import QRGenerator from './pages/QRGenerator';
import Settings from './pages/Settings';
import UserProfile from './pages/UserProfile';
import Users from './pages/Users';
import LandingPage from './pages/LandingPage';
import { clearAuthData, getToken, isTokenExpired } from './utils/auth';
import CompanyRequest from './pages/CompanyRequest';
import AuditLogs from './pages/AuditLogsPage';
import Payment from './pages/Payment';
import Checkout from './pages/payment/Checkout';
import PaymentSuccess from './pages/payment/PaymentSucess';

const App = () => {
  const token = getToken();
  const isAuthenticated = token && !isTokenExpired(token);

  if (!isAuthenticated) {
    clearAuthData();
  }

  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/users" element={isAuthenticated ? <ProtectedRoute allowedRoles={['Admin']}><Users /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/users/:id" element={isAuthenticated ? <ProtectedRoute allowedRoles={['Admin']}><UserProfile /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/doors" element={isAuthenticated ? <ProtectedRoute allowedRoles={['Admin']}><Doors /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/doors/:id" element={isAuthenticated ? <ProtectedRoute allowedRoles={['Admin']}><DoorDetails /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/create-door" element={isAuthenticated ? <ProtectedRoute allowedRoles={['Admin']}><QRGenerator /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/payments" element={isAuthenticated ? <ProtectedRoute allowedRoles={['Admin']}><Payment /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/checkout" element={isAuthenticated ? <ProtectedRoute allowedRoles={['Admin']}><Checkout /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/notify" element={<PaymentSuccess />} />
          <Route path="/settings" element={isAuthenticated ? <Settings /> : <Navigate to="/login" />} />
          <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
          <Route path="/companies" element={isAuthenticated ? <ProtectedRoute allowedRoles={['SuperAdmin']}><Companies /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/request" element={isAuthenticated ? <ProtectedRoute allowedRoles={['SuperAdmin']}><CompanyRequest /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/audit-logs" element={isAuthenticated ? <ProtectedRoute allowedRoles={['SuperAdmin']}><AuditLogs /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="//companies/:id" element={isAuthenticated ? <ProtectedRoute allowedRoles={['SuperAdmin']}><CompanyProfile /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/admin-users" element={isAuthenticated ? <ProtectedRoute allowedRoles={['SuperAdmin']}><AdminUsers /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="/admin-users/:id" element={isAuthenticated ? <ProtectedRoute allowedRoles={['SuperAdmin']}><AdminProfile /></ProtectedRoute> : <Navigate to="/login" />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/logout" element={<LogoutPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default App;