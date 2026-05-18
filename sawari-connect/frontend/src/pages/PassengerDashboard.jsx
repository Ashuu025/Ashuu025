import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaSearch, FaUser, FaEdit, FaStar } from 'react-icons/fa';
import { HiLocationMarker } from 'react-icons/hi';

const PassengerDashboard = () => {
  const { user, updateUser, logout } = useAuth();
  const [editName, setEditName] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    setLoading(true);
    try {
      const response = await authAPI.updatePassengerProfile({ name: name.trim() });
      updateUser({ ...user, name: response.data.user.name });
      toast.success('Name updated successfully');
      setEditName(false);
    } catch (error) {
      toast.error('Failed to update name');
    } finally {
      setLoading(false);
    }
  };

  const popularRoutes = [
    { from: 'Lal Chowk', to: 'Hazratbal' },
    { from: 'Bemina', to: 'Batmaloo' },
    { from: 'Airport', to: 'Dal Gate' },
    { from: 'Soura', to: 'Parimpora' },
    { from: 'Rajbagh', to: 'Nishat' },
    { from: 'Ganderbal', to: 'Lal Chowk' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Card */}
        <div className="card mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <FaUser className="text-xl text-primary-600" />
              </div>
              <div>
                {editName ? (
                  <form onSubmit={handleUpdateName} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field py-1 text-sm w-40"
                      autoFocus
                    />
                    <button type="submit" disabled={loading} className="text-primary-600 text-sm font-medium">
                      Save
                    </button>
                    <button type="button" onClick={() => setEditName(false)} className="text-gray-400 text-sm">
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center space-x-2">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                      Welcome, {user?.name || 'Passenger'}
                    </h1>
                    <button onClick={() => setEditName(true)} className="text-gray-400 hover:text-primary-600">
                      <FaEdit className="text-sm" />
                    </button>
                  </div>
                )}
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Your phone number is private and never shared
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Search */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Quick Search
          </h2>
          <Link
            to="/search"
            className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-700 p-4 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
          >
            <FaSearch className="text-primary-600 text-xl" />
            <span className="text-gray-500 dark:text-gray-400">Search by area, route, or destination...</span>
          </Link>
        </div>

        {/* Popular Routes */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Popular Routes
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {popularRoutes.map((route, index) => (
              <button
                key={index}
                onClick={() => navigate(`/search?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`)}
                className="flex items-center space-x-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-primary-200 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all text-left"
              >
                <HiLocationMarker className="text-primary-600 flex-shrink-0" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {route.from} → {route.to}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassengerDashboard;
