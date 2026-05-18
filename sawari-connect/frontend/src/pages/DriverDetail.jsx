import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { driversAPI, reviewsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FaCar, FaPhoneAlt, FaRoute, FaMapMarkerAlt, FaStar } from 'react-icons/fa';
import { HiStatusOnline, HiStatusOffline } from 'react-icons/hi';

const DriverDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [driver, setDriver] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewData, setReviewData] = useState({ rating: 0, review: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDriver();
    fetchReviews();
  }, [id]);

  const fetchDriver = async () => {
    try {
      const response = await driversAPI.getById(id);
      setDriver(response.data.driver);
    } catch (error) {
      toast.error('Driver not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewsAPI.getDriverReviews(id);
      setReviews(response.data.reviews || []);
    } catch (error) {
      // silent fail
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewData.rating) {
      toast.error('Please select a rating');
      return;
    }
    setSubmitting(true);
    try {
      await reviewsAPI.addReview(id, reviewData);
      toast.success('Review submitted successfully');
      setReviewData({ rating: 0, review: '' });
      fetchReviews();
      fetchDriver();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!driver) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <p className="text-gray-500">Driver not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Driver Profile Card */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-6">
            <div className="w-24 h-24 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
              <FaCar className="text-4xl text-primary-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{driver.name}</h1>
                <span className={`flex items-center space-x-1 text-xs font-medium px-2 py-1 rounded-full ${
                  driver.isAvailable
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {driver.isAvailable ? <><HiStatusOnline /><span>Online</span></> : <><HiStatusOffline /><span>Offline</span></>}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                  <FaRoute className="text-primary-500" />
                  <span>{driver.route?.from} → {driver.route?.to}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                  <FaCar className="text-primary-500" />
                  <span>{driver.vehicleType} - {driver.vehicleNumber}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                  <FaMapMarkerAlt className="text-primary-500" />
                  <span>{driver.currentArea}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 mt-4">
                <div className="flex items-center space-x-1">
                  <StarRating rating={Math.round(driver.averageRating)} readonly size="md" />
                  <span className="font-semibold text-gray-900 dark:text-white ml-2">
                    {driver.averageRating > 0 ? driver.averageRating.toFixed(1) : 'New'}
                  </span>
                </div>
                <span className="text-gray-500 dark:text-gray-400 text-sm">
                  ({driver.totalRatings} reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Call Button */}
          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
            {driver.isAvailable ? (
              <a
                href={`tel:${driver.phone}`}
                className="flex items-center justify-center space-x-3 bg-accent-500 hover:bg-accent-600 text-white py-4 rounded-xl font-semibold text-lg transition-all shadow-lg hover:shadow-xl w-full"
              >
                <FaPhoneAlt className="text-xl" />
                <span>Call {driver.name} - {driver.phone}</span>
              </a>
            ) : (
              <div className="text-center py-4 bg-gray-100 dark:bg-gray-700 rounded-xl text-gray-500 dark:text-gray-400 font-medium">
                This driver is currently unavailable
              </div>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Add Review */}
          {isAuthenticated && user?.role === 'passenger' && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Rate This Driver
              </h2>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Your Rating</label>
                  <StarRating
                    rating={reviewData.rating}
                    onRate={(r) => setReviewData({ ...reviewData, rating: r })}
                    size="lg"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Review (Optional)</label>
                  <textarea
                    value={reviewData.review}
                    onChange={(e) => setReviewData({ ...reviewData, review: e.target.value })}
                    placeholder="Share your experience..."
                    className="input-field resize-none h-24"
                    maxLength={500}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting || !reviewData.rating}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

          {/* Reviews List */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No reviews yet. Be the first to review!
              </p>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {reviews.map((review) => (
                  <div key={review._id} className="border-b border-gray-100 dark:border-gray-700 pb-4 last:border-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {review.passenger?.name || 'Passenger'}
                      </span>
                      <StarRating rating={review.rating} readonly size="sm" />
                    </div>
                    {review.review && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">{review.review}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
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

export default DriverDetail;
