import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import { useAppDispatch, useAppSelector } from './hooks';
import { loadUserFromStorage } from './store/slices/authSlice';
import { initializeTheme } from './store/slices/themeSlice';

// Layout components
import DashboardLayout from './components/layout/DashboardLayout';
import CustomerLayout from './components/layout/CustomerLayout';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Dashboard pages
import DashboardHome from './pages/dashboard/DashboardHome';
import MenuManagement from './pages/dashboard/MenuManagement';
import OrderManagement from './pages/dashboard/OrderManagement';
import TableManagement from './pages/dashboard/TableManagement';
import UserManagement from './pages/dashboard/UserManagement';
import InventoryManagement from './pages/dashboard/InventoryManagement';
import Reports from './pages/dashboard/Reports';

// Customer pages
import CustomerMenu from './pages/customer/CustomerMenu';
import CustomerCart from './pages/customer/CustomerCart';
import CustomerOrders from './pages/customer/CustomerOrders';
import TableAccess from './pages/customer/TableAccess';

// Kitchen pages
import KitchenDisplay from './pages/kitchen/KitchenDisplay';

// Protected route component
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  roles?: string[];
}> = ({ children, roles }) => {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Public route component (redirect if authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// App content component
const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Initialize theme and load user from storage
    dispatch(initializeTheme());
    dispatch(loadUserFromStorage());
  }, [dispatch]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Routes>
          {/* Public routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />

          {/* Customer routes (public) */}
          <Route path="/table/:qrCode" element={<TableAccess />} />
          <Route
            path="/customer/:tableId"
            element={
              <CustomerLayout>
                <Routes>
                  <Route index element={<CustomerMenu />} />
                  <Route path="menu" element={<CustomerMenu />} />
                  <Route path="cart" element={<CustomerCart />} />
                  <Route path="orders" element={<CustomerOrders />} />
                </Routes>
              </CustomerLayout>
            }
          />

          {/* Kitchen display (protected) */}
          <Route
            path="/kitchen"
            element={
              <ProtectedRoute roles={['kitchen', 'admin']}>
                <KitchenDisplay />
              </ProtectedRoute>
            }
          />

          {/* Dashboard routes (protected) */}
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Routes>
                    <Route index element={<DashboardHome />} />
                    <Route path="menu" element={<MenuManagement />} />
                    <Route path="orders" element={<OrderManagement />} />
                    <Route path="tables" element={<TableManagement />} />
                    <Route
                      path="users"
                      element={
                        <ProtectedRoute roles={['admin']}>
                          <UserManagement />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="inventory"
                      element={
                        <ProtectedRoute roles={['admin', 'waiter']}>
                          <InventoryManagement />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="reports"
                      element={
                        <ProtectedRoute roles={['admin', 'waiter']}>
                          <Reports />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Default redirects */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--toast-bg)',
              color: 'var(--toast-color)',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#FFFFFF',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#FFFFFF',
              },
            },
          }}
        />
      </div>
    </Router>
  );
};

// Main App component
const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;