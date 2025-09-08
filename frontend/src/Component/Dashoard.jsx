import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBox, FaUtensils, FaMoneyBill, FaStar, FaUsers, FaChartLine, FaFilter, FaExclamationTriangle, FaSync } from "react-icons/fa";

function Header({ title }) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm p-4 mb-6">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{title}</h1>
    </header>
  );
}

export function Dashboard() {
  const [restaurantData, setRestaurantData] = useState([]);
  const [ordersData, setOrdersData] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [dailyAnalytics, setDailyAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [dateRange, setDateRange] = useState({
    start: '2025-06-20',
    end: '2025-06-30'
  });
  const [filters, setFilters] = useState({
    restaurant: 'all',
    amountRange: { min: 0, max: 10000 },
    hourRange: { start: 0, end: 23 }
  });
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const encodedUrl = encodeURI('http://localhost/Kitchen Assignment/Backend/restaurants.php');
        const response = await axios.get(encodedUrl);
        
        if (response.data && response.data.error) {
          setError(response.data.error);
        } else {
          const data = Array.isArray(response.data) ? response.data : [];
          setRestaurantData(data);
        }
      } catch (err) {
        setError(err.message || 'Error fetching restaurant data');
      }
    };

    fetchRestaurants();
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const ordersUrl = 'http://localhost/Kitchen Assignment/Backend/orders.php';
        const encodedUrl = encodeURI(ordersUrl);
        
        const response = await axios.get(encodedUrl);
        
        if (response.data && response.data.error) {
          setError(response.data.error);
        } else if (response.data && response.data.success) {
          const data = Array.isArray(response.data.data.orders) ? response.data.data.orders : [];
          setOrdersData(data);
        } else {
          // Handle case where response might be a simple array
          const data = Array.isArray(response.data) ? response.data : [];
          setOrdersData(data);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Failed to fetch orders data');
        setOrdersData([]);
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    if (!selectedRestaurant || !ordersData.length) return;

    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    endDate.setHours(23, 59, 59, 999); // Include the entire end day

    const dailyData = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateString = currentDate.toISOString().split('T')[0];
      
      const dayOrders = ordersData.filter(order => {
        const orderDate = new Date(order.order_time).toISOString().split('T')[0];
        return orderDate === dateString && 
               order.restaurant_id === selectedRestaurant.id;
      });

      const ordersCount = dayOrders.length;
      
      const revenue = dayOrders.reduce((sum, order) => {
        const amount = typeof order.order_amount === 'string' 
          ? parseFloat(order.order_amount) 
          : order.order_amount;
        return sum + amount;
      }, 0);
      
      const avgOrderValue = ordersCount > 0 ? revenue / ordersCount : 0;
      
      const hourCounts = {};
      dayOrders.forEach(order => {
        const orderTime = new Date(order.order_time);
        const hour = orderTime.getHours();
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      });
      
      let peakHour = null;
      let maxOrders = 0;
      for (const [hour, count] of Object.entries(hourCounts)) {
        if (count > maxOrders) {
          maxOrders = count;
          peakHour = hour;
        }
      }

      dailyData.push({
        date: dateString,
        ordersCount,
        revenue,
        avgOrderValue,
        peakHour: peakHour ? `${peakHour}:00 - ${parseInt(peakHour) + 1}:00` : 'No orders'
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    setDailyAnalytics(dailyData);
  }, [selectedRestaurant, dateRange, ordersData]);

  const calculateMetrics = () => {
    const orders = Array.isArray(ordersData) ? ordersData : [];
    
    if (orders.length === 0) {
      return {
        totalOrders: 0,
        totalRevenue: 0,
        avgOrderValue: 0,
        peakHour: null,
        topRestaurants: []
      };
    }
    
    let filteredOrders = orders.filter(order => {
      if (filters.restaurant !== 'all' && order.restaurant_id !== parseInt(filters.restaurant)) {
        return false;
      }
      
      const orderAmount = typeof order.order_amount === 'string' 
        ? parseFloat(order.order_amount) 
        : order.order_amount;
        
      if (orderAmount < filters.amountRange.min || orderAmount > filters.amountRange.max) {
        return false;
      }
      
      const orderTime = new Date(order.order_time);
      const orderHour = orderTime.getHours();
      if (orderHour < filters.hourRange.start || orderHour > filters.hourRange.end) {
        return false;
      }
      
      return true;
    });
    
    const totalOrders = filteredOrders.length;
    const totalRevenue = filteredOrders.reduce((sum, order) => {
      const amount = typeof order.order_amount === 'string' 
        ? parseFloat(order.order_amount) 
        : order.order_amount;
      return sum + amount;
    }, 0);
    
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    const hourCounts = {};
    filteredOrders.forEach(order => {
      const orderTime = new Date(order.order_time);
      const hour = orderTime.getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });
    
    let peakHour = null;
    let maxOrders = 0;
    for (const [hour, count] of Object.entries(hourCounts)) {
      if (count > maxOrders) {
        maxOrders = count;
        peakHour = hour;
      }
    }
    
    const restaurantRevenue = {};
    filteredOrders.forEach(order => {
      const amount = typeof order.order_amount === 'string' 
        ? parseFloat(order.order_amount) 
        : order.order_amount;
        
      if (!restaurantRevenue[order.restaurant_id]) {
        restaurantRevenue[order.restaurant_id] = 0;
      }
      restaurantRevenue[order.restaurant_id] += amount;
    });
    
    const topRestaurants = Object.entries(restaurantRevenue)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, revenue]) => {
        const restaurant = restaurantData.find(r => r.id === parseInt(id));
        return {
          id: parseInt(id),
          name: restaurant ? restaurant.name : `Restaurant ${id}`,
          revenue: revenue
        };
      });
    
    return {
      totalOrders,
      totalRevenue,
      avgOrderValue,
      peakHour,
      topRestaurants
    };
  };

  const metrics = calculateMetrics();

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading restaurant data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 flex items-center">
          <FaExclamationTriangle className="mr-2" />
          <p>{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors flex items-center"
        >
          <FaSync className="mr-2" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 transition-all duration-300">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200">Dashboard Overview</h1>
      
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'overview' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'analytics' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('analytics')}
        >
          Restaurant Analytics
        </button>
      </div>
      
      {activeTab === 'overview' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Orders</p>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{metrics.totalOrders.toLocaleString()}</h3>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                  <FaBox className="text-blue-600 dark:text-blue-400 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Revenue</p>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">₹{metrics.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</h3>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                  <FaMoneyBill className="text-green-600 dark:text-green-400 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Restaurants</p>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{restaurantData.length}</h3>
                </div>
                <div className="p-3 bg-amber-100 dark:bg-amber-900 rounded-full">
                  <FaUtensils className="text-amber-600 dark:text-amber-400 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Avg Order Value</p>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">₹{metrics.avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</h3>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                  <FaStar className="text-purple-600 dark:text-purple-400 text-xl" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                <FaChartLine className="mr-2 text-green-500" />
                Top Restaurants by Revenue
              </h3>
              <div className="space-y-4">
                {metrics.topRestaurants.map((restaurant, index) => (
                  <div key={restaurant.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-amber-800'}`}>
                        {index + 1}
                      </div>
                      <span className="ml-3 font-medium text-gray-800 dark:text-white">
                        {restaurant.name}
                      </span>
                    </div>
                    <span className="font-semibold text-green-600">
                      ₹{restaurant.revenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                <FaFilter className="mr-2 text-blue-500" />
                Filters
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Restaurant
                  </label>
                  <select
                    value={filters.restaurant}
                    onChange={(e) => setFilters({...filters, restaurant: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  >
                    <option value="all">All Restaurants</option>
                    {restaurantData.map(restaurant => (
                      <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Order Amount Range (₹{filters.amountRange.min} - ₹{filters.amountRange.max})
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="range"
                      min="0"
                      max="10000"
                      step="100"
                      value={filters.amountRange.min}
                      onChange={(e) => setFilters({
                        ...filters, 
                        amountRange: {...filters.amountRange, min: parseInt(e.target.value)}
                      })}
                      className="w-full"
                    />
                    <input
                      type="range"
                      min="0"
                      max="10000"
                      step="100"
                      value={filters.amountRange.max}
                      onChange={(e) => setFilters({
                        ...filters, 
                        amountRange: {...filters.amountRange, max: parseInt(e.target.value)}
                      })}
                      className="w-full"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Order Hour Range ({filters.hourRange.start}:00 - {filters.hourRange.end}:00)
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="range"
                      min="0"
                      max="23"
                      value={filters.hourRange.start}
                      onChange={(e) => setFilters({
                        ...filters, 
                        hourRange: {...filters.hourRange, start: parseInt(e.target.value)}
                      })}
                      className="w-full"
                    />
                    <input
                      type="range"
                      min="0"
                      max="23"
                      value={filters.hourRange.end}
                      onChange={(e) => setFilters({
                        ...filters, 
                        hourRange: {...filters.hourRange, end: parseInt(e.target.value)}
                      })}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Restaurant Analytics</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Restaurant</label>
              <select 
                value={selectedRestaurant ? selectedRestaurant.id : ''}
                onChange={(e) => {
                  const restaurant = restaurantData.find(r => r.id === parseInt(e.target.value));
                  setSelectedRestaurant(restaurant || null);
                }}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
              >
                <option value="">Select a restaurant</option>
                {restaurantData.map(restaurant => (
                  <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date Range</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
            </div>
          </div>
          
          {selectedRestaurant ? (
            dailyAnalytics.length > 0 ? (
              <div className="overflow-x-auto">
                <h4 className="text-md font-medium text-gray-800 dark:text-white mb-4">Daily Analytics for {selectedRestaurant.name}</h4>
                
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Orders</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Revenue</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Avg Order Value</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Peak Hour</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {dailyAnalytics.map(day => (
                      <tr key={day.date}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{day.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{day.ordersCount}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">₹{day.revenue.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">₹{day.avgOrderValue.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{day.peakHour}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No data available for the selected restaurant and date range
              </p>
            )
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              Select a restaurant to view analytics
            </p>
          )}
        </div>
      )}
    </div>
  );
}