import { useState } from 'react';
import { NavLink } from "react-router-dom";
import { FaHome, FaUtensils, FaBox, FaCog, FaBars, FaTimes } from "react-icons/fa";

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div
      className={`
        h-screen bg-white dark:bg-gray-800 shadow-xl fixed left-0 top-0 p-5 flex flex-col
        transition-all duration-300 ease-in-out
        ${isCollapsed ? "w-20" : "w-64"}
      `}
    >
      {/* Header */}
      <div className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between"} mb-10`}>
        {!isCollapsed && (
          <h1 className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tight transition-opacity duration-300">
            My Dashboard
          </h1>
        )}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-300"
        >
          {isCollapsed ? <FaBars className="text-lg" /> : <FaTimes className="text-lg" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-3">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center p-3 rounded-lg transition-colors duration-300 ${
              isActive
                ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 shadow-md"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`
          }
        >
          <FaHome className="text-lg flex-shrink-0" />
          <span className={`ml-3 transition-all duration-300 overflow-hidden whitespace-nowrap ${
            isCollapsed ? "w-0 opacity-0" : "w-full opacity-100"
          }`}>
            Dashboard
          </span>
        </NavLink>

        <NavLink
          to="/restaurants"
          className={({ isActive }) =>
            `flex items-center p-3 rounded-lg transition-colors duration-300 ${
              isActive
                ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 shadow-md"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`
          }
        >
          <FaUtensils className="text-lg flex-shrink-0" />
          <span className={`ml-3 transition-all duration-300 overflow-hidden whitespace-nowrap ${
            isCollapsed ? "w-0 opacity-0" : "w-full opacity-100"
          }`}>
            Restaurants
          </span>
        </NavLink>

        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `flex items-center p-3 rounded-lg transition-colors duration-300 ${
              isActive
                ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 shadow-md"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`
          }
        >
          <FaBox className="text-lg flex-shrink-0" />
          <span className={`ml-3 transition-all duration-300 overflow-hidden whitespace-nowrap ${
            isCollapsed ? "w-0 opacity-0" : "w-full opacity-100"
          }`}>
            Orders
          </span>
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center p-3 rounded-lg transition-colors duration-300 ${
              isActive
                ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 shadow-md"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`
          }
        >
          <FaCog className="text-lg flex-shrink-0" />
          <span className={`ml-3 transition-all duration-300 overflow-hidden whitespace-nowrap ${
            isCollapsed ? "w-0 opacity-0" : "w-full opacity-100"
          }`}>
            Settings
          </span>
        </NavLink>
      </nav>
    </div>
  );
}