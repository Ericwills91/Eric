import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchTables } from '../../store/slices/tableSlice';
import { startTableSession } from '../../store/slices/tableSlice';
import { setTableSession } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TableSelection: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { tables, isLoading } = useAppSelector((state) => state.tables);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [customerCount, setCustomerCount] = useState<number>(1);
  const [isStartingSession, setIsStartingSession] = useState(false);

  useEffect(() => {
    dispatch(fetchTables({ status: 'available' }));
  }, [dispatch]);

  const handleStartSession = async () => {
    if (!selectedTable) {
      toast.error('Please select a table');
      return;
    }

    if (customerCount < 1) {
      toast.error('Customer count must be at least 1');
      return;
    }

    setIsStartingSession(true);
    try {
      const result = await dispatch(startTableSession({
        tableNumber: selectedTable,
        customerCount,
      })).unwrap();

      // Set table session in cart
      dispatch(setTableSession({
        tableNumber: selectedTable,
        sessionId: result.sessionId,
      }));

      toast.success('Table session started!');
      navigate(`/table/${selectedTable}?session=${result.sessionId}`);
    } catch (error: any) {
      toast.error(error || 'Failed to start table session');
    } finally {
      setIsStartingSession(false);
    }
  };

  const availableTables = tables.filter(table => table.status === 'available');

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to Our Restaurant
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Select your table to start ordering
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="card p-8">
            {/* Customer Count Selection */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                How many people will be dining?
              </label>
              <div className="flex flex-wrap gap-3">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                  <button
                    key={count}
                    onClick={() => setCustomerCount(count)}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      customerCount === count
                        ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                        : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'
                    }`}
                  >
                    {count} {count === 1 ? 'Person' : 'People'}
                  </button>
                ))}
              </div>
            </div>

            {/* Table Selection */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                Select an available table
              </label>
              
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="large" />
                </div>
              ) : availableTables.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-500 dark:text-gray-400 mb-4">
                    <svg
                      className="mx-auto h-12 w-12 mb-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-lg font-medium">No tables available</p>
                    <p className="text-sm">Please wait for a table to become available</p>
                  </div>
                  <button
                    onClick={() => dispatch(fetchTables({ status: 'available' }))}
                    className="btn btn-primary"
                  >
                    Refresh
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {availableTables.map((table) => (
                    <button
                      key={table._id}
                      onClick={() => setSelectedTable(table.tableNumber)}
                      className={`p-6 rounded-lg border-2 transition-all hover:shadow-md ${
                        selectedTable === table.tableNumber
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900'
                          : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'
                      } ${
                        table.capacity < customerCount
                          ? 'opacity-50 cursor-not-allowed'
                          : ''
                      }`}
                      disabled={table.capacity < customerCount}
                    >
                      <div className="text-center">
                        <div className="text-2xl font-bold mb-2">
                          Table {table.tableNumber}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {table.capacity} seats
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-500 capitalize">
                          {table.location}
                        </div>
                        {table.capacity < customerCount && (
                          <div className="text-xs text-red-500 mt-2">
                            Too small for your party
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/login')}
                className="btn btn-secondary"
              >
                Staff Login
              </button>
              <button
                onClick={handleStartSession}
                disabled={!selectedTable || isStartingSession || availableTables.length === 0}
                className="btn btn-primary flex items-center justify-center"
              >
                {isStartingSession ? (
                  <>
                    <LoadingSpinner size="small" color="white" className="mr-2" />
                    Starting Session...
                  </>
                ) : (
                  'Start Dining'
                )}
              </button>
            </div>

            {/* QR Code Info */}
            <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-start">
                <svg
                  className="h-5 w-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300">
                    Have a QR code?
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                    If you have a QR code from your table, you can scan it directly to start ordering.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableSelection;