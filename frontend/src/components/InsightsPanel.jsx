import React from 'react';

function InsightsPanel({ insights }) {
  if (!insights) {
    return (
      <div className="bg-white shadow rounded-lg p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
    );
  }

  const { totalTasks, openTasks, countsByPriority, overdueCount, dueSoonCount, estHoursPerDay, summary } = insights;

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Smart Insights</h2>
      
      {/* Summary Message */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
        <p className="text-blue-700">{summary}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Total Tasks</p>
          <p className="text-2xl font-semibold text-gray-900">{totalTasks}</p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Open Tasks</p>
          <p className="text-2xl font-semibold text-gray-900">{openTasks}</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Due Soon</p>
          <p className="text-2xl font-semibold text-gray-900">{dueSoonCount}</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="text-2xl font-semibold text-red-600">{overdueCount}</p>
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="mt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Priority Distribution</h3>
        <div className="grid grid-cols-3 gap-4">
          {countsByPriority.map(({ priority, c }) => (
            <div key={priority} className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 capitalize">{priority}</p>
              <p className="text-2xl font-semibold text-gray-900">{c}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Workload Estimate */}
      <div className="mt-6 bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Daily Workload Estimate</h3>
        <p className="text-3xl font-semibold text-indigo-600">{estHoursPerDay} hours/day</p>
        <p className="text-sm text-gray-500 mt-1">Average for the next 7 days</p>
      </div>
    </div>
  );
}

export default InsightsPanel;
