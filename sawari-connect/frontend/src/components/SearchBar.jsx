import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiSearch, HiLocationMarker } from 'react-icons/hi';

const SearchBar = ({ onSearch, compact = false }) => {
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [searchMode, setSearchMode] = useState('quick'); // quick or route
  const navigate = useNavigate();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      if (onSearch) {
        onSearch({ q: query.trim() });
      } else {
        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  const handleRouteSearch = (e) => {
    e.preventDefault();
    if (from.trim() || to.trim()) {
      const params = new URLSearchParams();
      if (from.trim()) params.set('from', from.trim());
      if (to.trim()) params.set('to', to.trim());
      
      if (onSearch) {
        onSearch({ from: from.trim(), to: to.trim() });
      } else {
        navigate(`/search?${params.toString()}`);
      }
    }
  };

  if (compact) {
    return (
      <form onSubmit={handleQuickSearch} className="relative w-full max-w-xl">
        <div className="relative">
          <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by area, route, or destination..."
            className="input-field pl-12 pr-24"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-1.5 rounded-lg font-medium transition-colors text-sm"
          >
            Search
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Search Mode Toggle */}
      <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1 mb-4">
        <button
          onClick={() => setSearchMode('quick')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
            searchMode === 'quick'
              ? 'bg-white dark:bg-gray-800 text-primary-600 shadow-sm'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          Quick Search
        </button>
        <button
          onClick={() => setSearchMode('route')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
            searchMode === 'route'
              ? 'bg-white dark:bg-gray-800 text-primary-600 shadow-sm'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          Route Search
        </button>
      </div>

      {searchMode === 'quick' ? (
        <form onSubmit={handleQuickSearch} className="relative">
          <div className="relative">
            <HiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 text-2xl" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by area, route, or destination..."
              className="w-full pl-14 pr-32 py-4 text-lg rounded-2xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none shadow-lg"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary py-2.5 px-6"
            >
              Search
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {['Lal Chowk', 'Hazratbal', 'Bemina', 'Airport', 'Soura'].map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => {
                  setQuery(area);
                  if (onSearch) {
                    onSearch({ q: area });
                  } else {
                    navigate(`/search?q=${encodeURIComponent(area)}`);
                  }
                }}
                className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-1.5 rounded-lg hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/30 transition-colors"
              >
                {area}
              </button>
            ))}
          </div>
        </form>
      ) : (
        <form onSubmit={handleRouteSearch} className="space-y-3">
          <div className="relative">
            <HiLocationMarker className="absolute left-5 top-1/2 -translate-y-1/2 text-green-500 text-xl" />
            <input
              type="text"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="From (e.g., Lal Chowk)"
              className="w-full pl-14 pr-4 py-3.5 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
          <div className="relative">
            <HiLocationMarker className="absolute left-5 top-1/2 -translate-y-1/2 text-red-500 text-xl" />
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="To (e.g., Hazratbal)"
              className="w-full pl-14 pr-4 py-3.5 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
          <button type="submit" className="btn-primary w-full py-3.5">
            Find Drivers on This Route
          </button>
        </form>
      )}
    </div>
  );
};

export default SearchBar;
