import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login, reset } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiUser } from 'react-icons/fi';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    if (isSuccess || user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'kitchen') {
        navigate('/kitchen');
      } else {
        navigate('/waiter');
      }
    }

    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    dispatch(login(formData));
  };

  // Quick login buttons for demo
  const quickLogin = (role) => {
    const credentials = {
      admin: { email: 'admin@restaurant.com', password: 'admin123' },
      waiter: { email: 'waiter@restaurant.com', password: 'waiter123' },
      kitchen: { email: 'kitchen@restaurant.com', password: 'kitchen123' },
    };
    
    setFormData(credentials[role]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 dark:from-dark-900 dark:to-dark-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white dark:bg-dark-700 rounded-full mb-4 shadow-lg">
            <FiUser className="text-4xl text-primary-600 dark:text-primary-400" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Restaurant POS</h1>
          <p className="text-primary-100 dark:text-gray-400">Sign in to your account</p>
        </div>

        <div className="card animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input pl-10"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="input pl-10"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full py-3 text-lg"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 text-center">
              Quick Demo Login:
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => quickLogin('admin')}
                className="btn btn-secondary text-sm py-2"
              >
                Admin
              </button>
              <button
                onClick={() => quickLogin('waiter')}
                className="btn btn-secondary text-sm py-2"
              >
                Waiter
              </button>
              <button
                onClick={() => quickLogin('kitchen')}
                className="btn btn-secondary text-sm py-2"
              >
                Kitchen
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-primary-100 dark:text-gray-500 mt-6 text-sm">
          © 2025 Restaurant POS System. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default Login;
