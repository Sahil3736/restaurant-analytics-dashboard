import { FaSun, FaMoon } from "react-icons/fa";
import { useEffect, useState } from "react";

export function Header({ title }) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="w-full bg-white dark:bg-gray-800 shadow-md px-6 py-4 flex items-center justify-between sticky top-0 z-10 transition-all duration-300">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">{title}</h2>
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleDarkMode}
          className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:scale-110 transform transition-all duration-300"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <FaSun className="text-lg" /> : <FaMoon className="text-lg" />}
        </button>
        <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2 rounded-lg shadow hover:scale-105 transform transition-all duration-300">
          + Add New
        </button>
      </div>
    </div>
  );
}