import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FaUsers, FaCar, FaStar, FaCheck, FaBan, FaTrash, FaUndo } from 'react-icons/fa';
import { HiStatusOnline, HiClock, HiExclamation } from 'react-icons/hi';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [driverFilter, setDriverFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchDrivers();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setStats(response.data.stats);
    } catch (error) {
      toast.error('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async (status = '') => {
    try {
      const response = await adminAPI.getDrivers({ status });
      setDrivers(response.data.drivers || []);
    } catch (error) {
      toast.error('Failed to fetch drivers');
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await adminAPI.getReviews();
      setReviews(response.data.reviews || []);
    } catch (error) {
      toast.error('Failed to fetch reviews');
    }
  };

  const handleApprove = async (id) => {
    try {
      await adminAPI.approveDriver(id);
      toast.success('Driver approved');
      fetchDrivers(driverFilter);
      fetchStats();
    } catch (error) {
      toast.error('Failed to approve driver');
    }
  };

  const handleBan = async (id) => {
    if (!confirm('Are you sure you want to ban this driver?')) return;
    try {
      await adminAPI.banDriver(id);
      toast.success('Driver banned');
      fetchDrivers(driverFilter);
      fetchStats();
    } catch (error) {
      toast.error('Failed to ban driver');
    }
  };

  const handleUnban = async (id) => {
    try {
      await adminAPI.unbanDriver(id);
      toast.success('Driver unbanned');
      fetchDrivers(driverFilter);
      fetchStats();
    } catch (error) {
      toast.error('Failed to unban driver');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this driver?')) return;
    try {
      await adminAPI.deleteDriver(id);
      toast.success('Driver deleted');
      fetchDrivers(driverFilter);
      fetchStats();
    } catch (error) {
      toast.error('Failed to delete driver');
    }
  };

  const handleDeleteReview = async (id) => {
    if (!confirm('Delete this review?')) return;
    try {
      await adminAPI.deleteReview(id);
      toast.success('Review deleted');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to delete review');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="flex bg-white dark:bg-gray-800 rounded-xl p-1 mb-6 shadow-sm overflow-x-auto">
          {['overview', 'drivers', 'reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                if (tab === 'reviews') fetchReviews();
                if (tab === 'drivers') fetchDrivers();
              }}
              className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm capitalize transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                  <FaCar className="text-xl text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalDrivers}</p>
                  <p className="text-sm text-gray-500">Total Drivers</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                  <HiStatusOnline className="text-xl text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.onlineDrivers}</p>
                  <p className="text-sm text-gray-500">Online Now</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                  <HiClock className="text-xl text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pendingDrivers}</p>
                  <p className="text-sm text-gray-500">Pending Approval</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                  <FaUsers className="text-xl text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalPassengers}</p>
                  <p className="text-sm text-gray-500">Passengers</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                  <FaCheck className="text-xl text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.approvedDrivers}</p>
                  <p className="text-sm text-gray-500">Approved Drivers</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                  <HiExclamation className="text-xl text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.bannedDrivers}</p>
                  <p className="text-sm text-gray-500">Banned Drivers</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                  <FaStar className="text-xl text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalReviews}</p>
                  <p className="text-sm text-gray-500">Total Reviews</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Drivers Tab */}
        {activeTab === 'drivers' && (
          <div>
            <div className="flex space-x-2 mb-4 overflow-x-auto">
              {[
                { val: '', label: 'All' },
                { val: 'pending', label: 'Pending' },
                { val: 'approved', label: 'Approved' },
                { val: 'banned', label: 'Banned' }
              ].map(f => (
                <button
                  key={f.val}
                  onClick={() => { setDriverFilter(f.val); fetchDrivers(f.val); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    driverFilter === f.val
                      ? 'bg-primary-600 text-white'
                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {drivers.map(driver => (
                <div key={driver._id} className="card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{driver.name}</h3>
                      {driver.isBanned && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Banned</span>}
                      {!driver.isApproved && !driver.isBanned && <span className="text-xs bg-yellow-100 text-yellow-600 px-2 py-0.5 rounded-full">Pending</span>}
                      {driver.isApproved && !driver.isBanned && <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">Approved</span>}
                    </div>
                    <p className="text-sm text-gray-500">{driver.phone} | {driver.vehicleType} | {driver.route?.from} → {driver.route?.to}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {!driver.isApproved && !driver.isBanned && (
                      <button onClick={() => handleApprove(driver._id)} className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200" title="Approve">
                        <FaCheck />
                      </button>
                    )}
                    {!driver.isBanned ? (
                      <button onClick={() => handleBan(driver._id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200" title="Ban">
                        <FaBan />
                      </button>
                    ) : (
                      <button onClick={() => handleUnban(driver._id)} className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200" title="Unban">
                        <FaUndo />
                      </button>
                    )}
                    <button onClick={() => handleDelete(driver._id)} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200" title="Delete">
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
              {drivers.length === 0 && (
                <p className="text-center text-gray-500 py-8">No drivers found</p>
              )}
            </div>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="space-y-3">
            {reviews.map(review => (
              <div key={review._id} className="card flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-gray-800 dark:text-gray-200">{review.passenger?.name}</span>
                    <span className="text-gray-400">→</span>
                    <span className="text-primary-600 font-medium">{review.driver?.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {[...Array(5)].map((_, i) => (
                      <FaStar key={i} className={`text-sm ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  {review.review && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{review.review}</p>}
                </div>
                <button onClick={() => handleDeleteReview(review._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                  <FaTrash />
                </button>
              </div>
            ))}
            {reviews.length === 0 && (
              <p className="text-center text-gray-500 py-8">No reviews found</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
