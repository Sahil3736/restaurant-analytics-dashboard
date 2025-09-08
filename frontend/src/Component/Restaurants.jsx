import { useEffect, useState } from 'react';
import axios from 'axios';
import RestaurantList from '../API/RestaurantList';
import RestaurantAnalytics from '../API/RestaurantAnalytics';
import RestaurantAnalyticsChart from '../API/RestaurantAnalyticsChart';

function Restaurants() {
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [restaurantData, setRestaurantData] = useState([]);
  const [ordersData, setOrdersData] = useState([]);
  const [dailyAnalytics, setDailyAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    start: '2025-06-20',
    end: '2025-06-30'
  });
  const [viewMode, setViewMode] = useState('table'); 

  useEffect(() => {
    const encodedUrl = encodeURI('http://localhost/Kitchen Assignment/Backend/restaurants.php');

    axios.get(encodedUrl)
      .then((response) => {
        if (response.data.error) {
          setError(response.data.error);
        } else {
          setRestaurantData(response.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Error fetching data');
        setLoading(false);
        setRestaurantData([]); 
      });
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
          const data = Array.isArray(response.data) ? response.data : [];
          setOrdersData(data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Failed to fetch orders data');
        setOrdersData([]);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    if (!selectedRestaurant || !ordersData.length) return;

    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    endDate.setHours(23, 59, 59, 999); 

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
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
          <p>{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      {selectedRestaurant ? (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
              Analytics for {selectedRestaurant.name}
            </h2>
            <button
              onClick={() => setSelectedRestaurant(null)}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              Back to Restaurants
            </button>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Date Range</h3>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Start Date</label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">End Date</label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
            </div>
          </div>
          
          <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
            <button
              className={`py-2 px-4 font-medium ${viewMode === 'table' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
              onClick={() => setViewMode('table')}
            >
              Table View
            </button>
            <button
              className={`py-2 px-4 font-medium ${viewMode === 'chart' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
              onClick={() => setViewMode('chart')}
            >
              Chart View
            </button>
          </div>
          
          {viewMode === 'table' ? (
            <RestaurantAnalytics 
              restaurant={selectedRestaurant} 
              dailyData={dailyAnalytics} 
            />
          ) : (
            <RestaurantAnalyticsChart 
              data={dailyAnalytics} 
              restaurantName={selectedRestaurant.name} 
            />
          )}
        </div>
      ) : (
        <RestaurantList 
          onRestaurantSelect={setSelectedRestaurant} 
          restaurantData={restaurantData} 
          loading={loading} 
          error={error}
        />
      )}
    </div>
  );
}

export default Restaurants;