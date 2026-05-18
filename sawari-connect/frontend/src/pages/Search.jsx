import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchAPI } from '../services/api';
import SearchBar from '../components/SearchBar';
import DriverCard from '../components/DriverCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { HiFilter, HiX } from 'react-icons/hi';
import { FaCar } from 'react-icons/fa';

const Search = () => {
  const [searchParams] = useSearchParams();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    vehicleType: '',
    available: true
  });

  useEffect(() => {
    const q = searchParams.get('q');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (q || from || to) {
      handleSearch({ q, from, to });
    }
  }, [searchParams]);

  const handleSearch = async (params) => {
    setLoading(true);
    setSearched(true);
    try {
      const searchQuery = {
        ...params,
        vehicleType: filters.vehicleType || undefined,
        available: filters.available ? 'true' : undefined
      };

      // Remove empty params
      Object.keys(searchQuery).forEach(key => {
        if (!searchQuery[key]) delete searchQuery[key];
      });

      const response = await searchAPI.search(searchQuery);
      setDrivers(response.data.drivers || []);
    } catch (error) {
      setDrivers([]);
    } finally {
      setLoading(false);
    }
  };

  const vehicleTypes = ['Sumo', 'Auto', 'Taxi', 'Bus', 'Tempo', 'Car', 'Van'];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      {/* Search Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-100 dark:border-gray-700 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Find Your Driver
          </h1>
          <SearchBar onSearch={handleSearch} />
        </div>
      </div>

      {/* Filters & Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            {searched && (
              <p className="text-gray-600 dark:text-gray-400">
                <span className="font-semibold text-gray-900 dark:text-white">{drivers.length}</span> drivers found
              </p>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 hover:border-primary-300 transition-colors"
          >
            <HiFilter />
            <span>Filters</span>
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-6 shadow-sm border border-gray-100 dark:border-gray-700 animate-slide-down">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
              <button onClick={() => setShowFilters(false)} className="text-gray-400 hover:text-gray-600">
                <HiX className="text-xl" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Vehicle Type
                </label>
                <select
                  value={filters.vehicleType}
                  onChange={(e) => setFilters({ ...filters, vehicleType: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Types</option>
                  {vehicleTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Availability
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.available}
                    onChange={(e) => setFilters({ ...filters, available: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-gray-700 dark:text-gray-300">Show only available drivers</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <LoadingSpinner text="Searching for drivers..." />
        ) : searched && drivers.length === 0 ? (
          <div className="text-center py-16">
            <FaCar className="text-6xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
              No drivers found
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Try searching with a different route or area
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-6">
            {drivers.map((driver) => (
              <DriverCard key={driver._id} driver={driver} />
            ))}
          </div>
        )}

        {/* Initial state */}
        {!searched && !loading && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Search for drivers
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Enter a route, area, or destination to find available drivers
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
