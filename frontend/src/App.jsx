import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import socketService from './utils/socket';

// Pages
import Login from './pages/Login';
import CustomerTablet from './pages/CustomerTablet';
import WaiterDashboard from './pages/WaiterDashboard';
import KitchenDisplay from './pages/KitchenDisplay';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const { mode } = useSelector((state) => state.theme);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Apply theme on load
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Connect to socket
    socketService.connect();

    return () => {
      socketService.disconnect();
    };
  }, [mode]);

  // Protected route wrapper
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: mode === 'dark' ? '#1e293b' : '#fff',
            color: mode === 'dark' ? '#fff' : '#333',
          },
        }}
      />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/table/:qrCode" element={<CustomerTablet />} />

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

        {/* Default redirect based on role */}
        <Route
          path="/"
          element={
            user ? (
              user.role === 'admin' ? <Navigate to="/admin" /> :
              user.role === 'kitchen' ? <Navigate to="/kitchen" /> :
              <Navigate to="/waiter" />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </>
  );
}

export default App;
