import React from 'react';

const Reports: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Reports & Analytics
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          View sales reports, analytics, and business insights.
        </p>
        
        <div className="mt-8 text-center">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Reports & Analytics Coming Soon
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            This feature is currently under development.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;