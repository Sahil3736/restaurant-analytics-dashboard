import React, { useState, useMemo } from 'react';
import { FaTrophy } from 'react-icons/fa';

const orders = [
  { id: 1, restaurant_id: 102, order_amount: 996, order_time: "2025-06-24T15:00:00" },
  { id: 2, restaurant_id: 104, order_amount: 980, order_time: "2025-06-25T18:45:00" },
];

const restaurants = [
  { id: 101, name: "Tandoori Treats", location: "Bangalore", cuisine: "North Indian" },
  { id: 102, name: "Sushi Bay", location: "Mumbai", cuisine: "Japanese" },
  { id: 103, name: "Pasta Palace", location: "Delhi", cuisine: "Italian" },
  { id: 104, name: "Burger Hub", location: "Hyderabad", cuisine: "American" }
];

function TopRestaurants() {
  const [dateRange, setDateRange] = useState({
    start: '2025-06-22',
    end: '2025-06-28'
  });

  const topRestaurants = useMemo(() => {
    const revenueByRestaurant = {};
    
    orders.forEach(order => {
      const orderDate = order.order_time.split('T')[0];
      if (orderDate >= dateRange.start && orderDate <= dateRange.end) {
        if (!revenueByRestaurant[order.restaurant_id]) {
          revenueByRestaurant[order.restaurant_id] = {
            revenue: 0,
            orders: 0
          };
        }
        revenueByRestaurant[order.restaurant_id].revenue += order.order_amount;
        revenueByRestaurant[order.restaurant_id].orders++;
      }
    });
    
    return Object.entries(revenueByRestaurant)
      .map(([restaurantId, data]) => ({
        restaurant: restaurants.find(r => r.id === parseInt(restaurantId))?.name || `Restaurant ${restaurantId}`,
        revenue: data.revenue,
        orders: data.orders,
        aov: data.orders > 0 ? data.revenue / data.orders : 0
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 3);
  }, [dateRange]);

  // Simple bar chart for top restaurants
  const TopRestaurantsChart = () => {
    const maxRevenue = Math.max(...topRestaurants.map(r => r.revenue));
    
    return (
      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded mb-6">
        <h3 className="text-lg font-semibold mb-4">Revenue Comparison</h3>
        <div className="flex items-end justify-between h-48">
          {topRestaurants.map((restaurant, index) => (
            <div key={index} className="flex flex-col items-center flex-1">
              <div 
                className="w-4/5 bg-indigo-500 rounded-t transition-all duration-500"
                style={{ height: `${(restaurant.revenue / maxRevenue) * 100}%` }}
              ></div>
              <div className="text-xs mt-2 text-center">{restaurant.restaurant}</div>
              <div className="text-xs mt-1">₹{restaurant.revenue.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <FaTrophy /> Top 3 Restaurants by Revenue
      </h2>
      
      <div className="flex gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <div>
          <label className="block text-sm font-medium mb-1">Start Date</label>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="p-2 border border-gray-300 rounded dark:bg-gray-600 dark:border-gray-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Date</label>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="p-2 border border-gray-300 rounded dark:bg-gray-600 dark:border-gray-500"
          />
        </div>
      </div>

      <TopRestaurantsChart />

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700">
              <th className="p-3 text-left">Rank</th>
              <th className="p-3 text-left">Restaurant</th>
              <th className="p-3 text-left">Revenue</th>
              <th className="p-3 text-left">Orders</th>
              <th className="p-3 text-left">Average Order Value</th>
            </tr>
          </thead>
          <tbody>
            {topRestaurants.map((restaurant, index) => (
              <tr key={index} className="border-b dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="p-3 font-bold">#{index + 1}</td>
                <td className="p-3">{restaurant.restaurant}</td>
                <td className="p-3">₹{restaurant.revenue.toFixed(2)}</td>
                <td className="p-3">{restaurant.orders}</td>
                <td className="p-3">₹{restaurant.aov.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TopRestaurants;