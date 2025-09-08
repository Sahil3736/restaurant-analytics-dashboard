import React, { useState, useMemo, useEffect } from 'react';
// import { FaUtensils, FaSearch, FaFilter, FaArrowUp, FaArrowDown, FaChartLine } from 'react-icons/fa';
import axios from 'axios';


const customStyles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  @keyframes slideIn {
    from { opacity: 0; transform: translateX(-20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  
  .animate-fade-in {
    animation: fadeIn 0.5s ease-out forwards;
  }
  
  .animate-slide-in {
    animation: slideIn 0.4s ease-out forwards;
  }
  
  .restaurant-row {
    transition: all 0.2s ease;
  }
  
  .restaurant-row:hover {
    background-color: #f8f9fa;
  }
`;

function RestaurantList({ onRestaurantSelect }) {
  const [restaurantData, setRestaurantData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
  const [cuisineFilter, setCuisineFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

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

  // Get unique cuisines and locations for filters
  const cuisines = useMemo(() => [...new Set(restaurantData.map(r => r.cuisine))], [restaurantData]);
  const locations = useMemo(() => [...new Set(restaurantData.map(r => r.location))], [restaurantData]);

  const filteredAndSortedRestaurantData = useMemo(() => {
    let filtered = restaurantData.filter(restaurant => 
      restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (cuisineFilter === 'all' || restaurant.cuisine === cuisineFilter) &&
      (locationFilter === 'all' || restaurant.location === locationFilter)
    );

    return filtered.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });
  }, [restaurantData, searchTerm, sortConfig, cuisineFilter, locationFilter]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const averageRating = useMemo(() => {
    if (restaurantData.length === 0) return 0;
    const total = restaurantData.reduce((sum, restaurant) => sum + parseFloat(restaurant.rating || 0), 0);
    return (total / restaurantData.length).toFixed(1);
  }, [restaurantData]);

  if (loading) return <p className="p-6 text-center">Loading data...</p>;
  if (error) return <p className="p-6 text-center text-red-500">Error: {error}</p>;

  return (
    <>
      <style>{`
        .hover-lift:hover {
          transform: translateY(-5px);
          transition: transform 0.2s ease;
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-slide-in {
          animation: slideIn 0.5s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .restaurant-row:hover {
          background-color: #f9fafb;
        }
      `}</style>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 hover-lift animate-fade-in">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 animate-slide-in">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 flex items-center">
              <span className="mr-3 text-blue-600">🍽️</span>
              Restaurant Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-300">Manage and analyze your restaurant performance</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <div className="bg-white dark:bg-gray-700 rounded-lg p-5 shadow-sm animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300 mb-2">Total Restaurants</h3>
              <p className="text-2xl font-semibold text-gray-800 dark:text-white">{restaurantData.length}</p>
            </div>
            
            <div className="bg-white dark:bg-gray-700 rounded-lg p-5 shadow-sm animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300 mb-2">Cuisine Types</h3>
              <p className="text-2xl font-semibold text-gray-800 dark:text-white">{cuisines.length}</p>
            </div>
            
            <div className="bg-white dark:bg-gray-700 rounded-lg p-5 shadow-sm animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300 mb-2">Cities</h3>
              <p className="text-2xl font-semibold text-gray-800 dark:text-white">{locations.length}</p>
            </div>
            
            <div className="bg-white dark:bg-gray-700 rounded-lg p-5 shadow-sm animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300 mb-2">Avg. Rating</h3>
              <p className="text-2xl font-semibold text-gray-800 dark:text-white">{averageRating}/5</p>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white dark:bg-gray-700 rounded-lg shadow-sm p-5 mb-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <span className="text-gray-400">🔍</span>
                </div>
                <input
                  type="text"
                  placeholder="Search restaurants by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                />
              </div>
              
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-white rounded-md hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors duration-200"
              >
                <span>🔧</span>
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>

            {/* Expandable Filters */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cuisine</label>
                  <select 
                    value={cuisineFilter}
                    onChange={(e) => setCuisineFilter(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                  >
                    <option value="all">All Cuisines</option>
                    {cuisines.map(cuisine => (
                      <option key={cuisine} value={cuisine}>{cuisine}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Location</label>
                  <select 
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-gray-600 dark:text-white dark:border-gray-500"
                  >
                    <option value="all">All Locations</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Results Count and Sort */}
          <div className="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 animate-fade-in">
            <p className="text-gray-600 dark:text-gray-300">
              Showing <span className="font-medium">{filteredAndSortedRestaurantData.length}</span> of <span className="font-medium">{restaurantData.length}</span> restaurants
            </p>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-300">Sort by:</span>
              <select 
                value={sortConfig.key}
                onChange={(e) => requestSort(e.target.value)}
                className="p-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:text-white dark:border-gray-500"
              >
                <option value="name">Name</option>
                <option value="location">Location</option>
                <option value="cuisine">Cuisine</option>
                <option value="rating">Rating</option>
              </select>
              <button 
                onClick={() => setSortConfig({
                  ...sortConfig, 
                  direction: sortConfig.direction === 'ascending' ? 'descending' : 'ascending'
                })}
                className="p-1 bg-gray-100 dark:bg-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors"
                aria-label={`Sort ${sortConfig.direction === 'ascending' ? 'descending' : 'ascending'}`}
              >
                {sortConfig.direction === 'ascending' ? '↑' : '↓'}
              </button>
            </div>
          </div>
                          
          {/* Restaurants Table */}
          <div className="bg-white dark:bg-gray-700 rounded-lg shadow-sm overflow-hidden animate-fade-in">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-600 border-b border-gray-300 dark:border-gray-500">
                    <th 
                      className="p-4 text-left cursor-pointer text-sm font-medium text-gray-700 dark:text-white"
                      onClick={() => requestSort('name')}
                    >
                      <div className="flex items-center">
                        Name 
                        {sortConfig.key === 'name' && (
                          <span className="ml-1">
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </th>
                    <th 
                      className="p-4 text-left cursor-pointer text-sm font-medium text-gray-700 dark:text-white"
                      onClick={() => requestSort('location')}
                    >
                      <div className="flex items-center">
                        Location
                        {sortConfig.key === 'location' && (
                          <span className="ml-1">
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </th>
                    <th 
                      className="p-4 text-left cursor-pointer text-sm font-medium text-gray-700 dark:text-white"
                      onClick={() => requestSort('cuisine')}
                    >
                      <div className="flex items-center">
                        Cuisine
                        {sortConfig.key === 'cuisine' && (
                          <span className="ml-1">
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </th>
                    <th className="p-4 text-left text-sm font-medium text-gray-700 dark:text-white">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSortedRestaurantData.map((restaurant) => (
                    <tr 
                      key={restaurant.id} 
                      className="restaurant-row border-b border-gray-200 dark:border-gray-500"
                    >
                      <td className="p-4 font-medium text-gray-800 dark:text-white">{restaurant.name}</td>
                      <td className="p-4 text-gray-600 dark:text-gray-300">{restaurant.location}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-white rounded-md text-xs">
                          {restaurant.cuisine}
                        </span>
                      </td>
                      
                      <td className="p-4">
                        <button
                          onClick={() => onRestaurantSelect(restaurant)}
                          className="flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-200 text-sm"
                        >
                          <span>📊</span>
                          View Analytics
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredAndSortedRestaurantData.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <span className="text-4xl mx-auto mb-3 block">🍽️</span>
                <p>No restaurants found matching your criteria</p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setCuisineFilter('all');
                    setLocationFilter('all');
                  }}
                  className="mt-3 text-blue-500 hover:text-blue-700 transition-colors text-sm"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default RestaurantList;