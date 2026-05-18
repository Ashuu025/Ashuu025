import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { driversAPI, reviewsAPI } from '../services/api';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FaCar, FaRoute, FaMapMarkerAlt, FaStar, FaEdit, FaPhone } from 'react-icons/fa';
import { HiStatusOnline, HiStatusOffline } from 'react-icons/hi';

const DriverDashboard = () => {
  const { user, updateUser } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    vehicleType: '',
    vehicleNumber: '',
    routeFrom: '',
    routeTo: '',
    currentArea: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        vehicleType: user.vehicleType || '',
        vehicleNumber: user.vehicleNumber || '',
        routeFrom: user.route?.from || '',
        routeTo: user.route?.to || '',
        currentArea: user.currentArea || ''
      });
      fetchReviews();
    }
  }, [user]);

  const fetchReviews = async () => {
    try {
      const response = await reviewsAPI.getDriverReviews(user.id);
      setReviews(response.data.reviews || []);
    } catch (error) {
      // silent fail
    }
  };

  const toggleAvailability = async () => {
    try {
      const response = await driversAPI.toggleAvailability(!user.isAvailable);
      updateUser({ ...user, isAvailable: response.data.isAvailable });
      toast.success(response.data.message);
    } catch (error) {
      toast.error('Failed to update availability');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await driversAPI.updateProfile(formData);
      updateUser({ ...user, ...response.data.driver });
      toast.success('Profile updated successfully');
      setEditMode(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <FaCar className="text-2xl text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h1>
                <p className="text-gray-500 dark:text-gray-400 flex items-center space-x-2">
                  <FaPhone className="text-xs" />
                  <span>{user.phone}</span>
                </p>
              </div>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              {/* Approval Status */}
              {!user.isApproved && (
                <span className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 px-3 py-1 rounded-full text-sm font-medium">
                  Pending Approval
                </span>
              )}
              {/* Availability Toggle */}
              <button
                onClick={toggleAvailability}
                disabled={!user.isApproved}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all ${
                  user.isAvailable
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-200'
                } ${!user.isApproved ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {user.isAvailable ? (
                  <><HiStatusOnline /><span>Online</span></>
                ) : (
                  <><HiStatusOffline /><span>Offline</span></>
                )}
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">{user.averageRating || 0}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">{user.totalRatings || 0}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Reviews</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">{user.vehicleType}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Vehicle</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Profile Info / Edit */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Details</h2>
              <button
                onClick={() => setEditMode(!editMode)}
                className="text-primary-600 hover:text-primary-700 flex items-center space-x-1"
              >
                <FaEdit />
                <span className="text-sm">{editMode ? 'Cancel' : 'Edit'}</span>
              </button>
            </div>

            {editMode ? (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Full Name"
                  className="input-field"
                />
                <select
                  value={formData.vehicleType}
                  onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                  className="input-field"
                >
                  {['Sumo', 'Auto', 'Taxi', 'Bus', 'Tempo', 'Car', 'Van', 'Other'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                  placeholder="Vehicle Number"
                  className="input-field uppercase"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={formData.routeFrom}
                    onChange={(e) => setFormData({ ...formData, routeFrom: e.target.value })}
                    placeholder="Route From"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={formData.routeTo}
                    onChange={(e) => setFormData({ ...formData, routeTo: e.target.value })}
                    placeholder="Route To"
                    className="input-field"
                  />
                </div>
                <input
                  type="text"
                  value={formData.currentArea}
                  onChange={(e) => setFormData({ ...formData, currentArea: e.target.value })}
                  placeholder="Current Area"
                  className="input-field"
                />
                <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                  <FaRoute className="text-primary-500" />
                  <span>{user.route?.from} → {user.route?.to}</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                  <FaCar className="text-primary-500" />
                  <span>{user.vehicleType} - {user.vehicleNumber}</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                  <FaMapMarkerAlt className="text-primary-500" />
                  <span>{user.currentArea}</span>
                </div>
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">No reviews yet</p>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {reviews.map((review) => (
                  <div key={review._id} className="border-b border-gray-100 dark:border-gray-700 pb-3 last:border-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">
                        {review.passenger?.name || 'Passenger'}
                      </span>
                      <StarRating rating={review.rating} readonly size="sm" />
                    </div>
                    {review.review && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{review.review}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
