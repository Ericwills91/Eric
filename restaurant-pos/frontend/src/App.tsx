import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import { useAppDispatch, useAppSelector } from './store';
import { getCurrentUser } from './store/slices/authSlice';
import { setTheme } from './store/slices/appSlice';
import socketService from './services/socketService';

// Pages
import LoginPage from './pages/auth/LoginPage';
import CustomerInterface from './pages/customer/CustomerInterface';
import WaiterDashboard from './pages/waiter/WaiterDashboard';
import KitchenDisplay from './pages/kitchen/KitchenDisplay';
import AdminDashboard from './pages/admin/AdminDashboard';
import TableSelection from './pages/customer/TableSelection';

// Components
import ProtectedRoute from './components/common/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

function AppContent() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading, token } = useAppSelector((state) => state.auth);
  const { theme } = useAppSelector((state) => state.app);

  useEffect(() => {
    // Initialize theme
    dispatch(setTheme(theme));
  }, [dispatch, theme]);

  useEffect(() => {
    // Initialize socket connection
    socketService.connect();

    return () => {
      socketService.disconnect();
    };
  }, []);

  useEffect(() => {
    // Get current user if token exists
    if (token && !isAuthenticated) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, token, isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/table/:tableNumber" element={<CustomerInterface />} />
          <Route path="/table-selection" element={<TableSelection />} />
          
          {/* Protected Routes */}
          <Route
            path="/waiter"
            element={
              <ProtectedRoute allowedRoles={['waiter', 'admin']}>
                <WaiterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/kitchen"
            element={
              <ProtectedRoute allowedRoles={['kitchen', 'admin']}>
                <KitchenDisplay />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          {/* Default redirects */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate to="/waiter" replace />
              ) : (
                <Navigate to="/table-selection" replace />
              )
            }
          />
          
          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            className: 'dark:bg-gray-800 dark:text-white',
          }}
        />
      </div>
    </Router>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
