import { Routes, Route, Navigate, Link } from 'react-router-dom';
import CustomerPage from './pages/CustomerPage';
import DashboardPage from './pages/DashboardPage';
import KdsPage from './pages/KdsPage';
import LoginPage from './pages/LoginPage';

function App() {
  return (
    <div className="min-h-screen">
      <nav className="p-4 flex gap-4 border-b border-gray-200 dark:border-gray-800">
        <Link to="/" className="font-semibold">Customer</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/kds">KDS</Link>
        <Link to="/login" className="ml-auto">Login</Link>
      </nav>
      <Routes>
        <Route path="/" element={<CustomerPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/kds" element={<KdsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
