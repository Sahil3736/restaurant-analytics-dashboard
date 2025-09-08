import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  ComposedChart,
  Area
} from 'recharts';

const RestaurantAnalyticsChart = ({ data, restaurantName }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <p className="text-gray-500 dark:text-gray-400 text-center">
          No data available for chart
        </p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = data.map(day => ({
    date: day.date,
    orders: day.ordersCount,
    revenue: day.revenue,
    avgValue: day.avgOrderValue,
    // Convert peak hour to a number for the chart (take the first hour)
    peakHour: day.peakHour === 'No orders' ? 0 : parseInt(day.peakHour.split(':')[0])
  }));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
        Analytics Summary for {restaurantName}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Daily Orders Chart */}
        <div className="h-80">
          <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">Daily Orders</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="orders" fill="#8884d8" name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Revenue Chart */}
        <div className="h-80">
          <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">Daily Revenue</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Revenue']} />
              <Legend />
              <Bar dataKey="revenue" fill="#82ca9d" name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Average Order Value Chart */}
        <div className="h-80">
          <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">Average Order Value</h4>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Avg. Order Value']} />
              <Legend />
              <Line type="monotone" dataKey="avgValue" stroke="#ff7300" name="Avg. Order Value" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Peak Order Hour Chart */}
        <div className="h-80">
          <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">Peak Order Hour</h4>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 23]} />
              <Tooltip formatter={(value) => [`${value}:00`, 'Peak Hour']} />
              <Legend />
              <Area type="monotone" dataKey="peakHour" fill="#8884d8" stroke="#8884d8" name="Peak Hour" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default RestaurantAnalyticsChart;