import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminStores from './pages/AdminStores';
import UserStores from './pages/UserStores';
import StoreOwnerDashboard from './pages/StoreOwnerDashboard';
import UpdatePassword from './pages/UpdatePassword';
import Layout from './components/Layout';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'store_owner') return <Navigate to="/owner" replace />;
    return <Navigate to="/stores" replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="stores" element={<AdminStores />} />
        <Route path="password" element={<UpdatePassword />} />
      </Route>

      {/* User routes */}
      <Route path="/stores" element={<ProtectedRoute roles={['user']}><Layout /></ProtectedRoute>}>
        <Route index element={<UserStores />} />
        <Route path="password" element={<UpdatePassword />} />
      </Route>

      {/* Store owner routes */}
      <Route path="/owner" element={<ProtectedRoute roles={['store_owner']}><Layout /></ProtectedRoute>}>
        <Route index element={<StoreOwnerDashboard />} />
        <Route path="password" element={<UpdatePassword />} />
      </Route>

      <Route path="/unauthorized" element={<div style={{textAlign:'center',padding:'100px',color:'var(--text-muted)'}}>Access Denied</div>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1a1a26', color: '#e8e8f0', border: '1px solid #2a2a3e' }
        }} />
      </BrowserRouter>
    </AuthProvider>
  );
}
