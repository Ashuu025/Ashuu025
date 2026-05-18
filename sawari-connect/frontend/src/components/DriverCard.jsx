import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaPhoneAlt, FaCar, FaRoute, FaMapMarkerAlt } from 'react-icons/fa';
import { HiStatusOnline, HiStatusOffline } from 'react-icons/hi';

const DriverCard = ({ driver }) => {
  const [showPhone, setShowPhone] = useState(false);

  const {
    _id,
    name,
    phone,
    vehicleType,
    vehicleNumber,
    route,
    currentArea,
    isAvailable,
    averageRating,
    totalRatings,
    profilePhoto
  } = driver;

  return (
    <div className="card hover:scale-[1.02] animate-fade-in">
      <div className="flex items-start space-x-4">
        {/* Profile Photo */}
        <div className="flex-shrink-0">
          <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
            {profilePhoto && profilePhoto !== '/uploads/default-driver.png' ? (
              <img src={profilePhoto} alt={name} className="w-full h-full object-cover" />
            ) : (
              <FaCar className="text-2xl text-primary-600" />
            )}
          </div>
        </div>

        {/* Driver Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
              {name}
            </h3>
            <span className={`flex items-center space-x-1 text-xs font-medium px-2 py-1 rounded-full ${
              isAvailable 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {isAvailable ? (
                <><HiStatusOnline className="text-sm" /><span>Online</span></>
              ) : (
                <><HiStatusOffline className="text-sm" /><span>Offline</span></>
              )}
            </span>
          </div>

          {/* Route */}
          <div className="flex items-center space-x-2 mt-2 text-gray-600 dark:text-gray-400">
            <FaRoute className="text-primary-500 flex-shrink-0" />
            <span className="text-sm">{route?.from} → {route?.to}</span>
          </div>

          {/* Vehicle & Area */}
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <span className="flex items-center space-x-1 text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-lg text-gray-600 dark:text-gray-300">
              <FaCar className="text-xs" />
              <span>{vehicleType}</span>
            </span>
            <span className="flex items-center space-x-1 text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-lg text-gray-600 dark:text-gray-300">
              <FaMapMarkerAlt className="text-xs" />
              <span>{currentArea}</span>
            </span>
          </div>

          {/* Rating */}
          <div className="flex items-center space-x-2 mt-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <FaStar
                  key={i}
                  className={`text-sm ${
                    i < Math.round(averageRating)
                      ? 'text-yellow-400'
                      : 'text-gray-300 dark:text-gray-600'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {averageRating > 0 ? averageRating.toFixed(1) : 'New'} ({totalRatings} reviews)
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-3 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
        {isAvailable ? (
          <>
            {showPhone ? (
              <a
                href={`tel:${phone}`}
                className="flex-1 flex items-center justify-center space-x-2 bg-accent-500 hover:bg-accent-600 text-white py-2.5 rounded-xl font-medium transition-all"
              >
                <FaPhoneAlt />
                <span>{phone}</span>
              </a>
            ) : (
              <button
                onClick={() => setShowPhone(true)}
                className="flex-1 flex items-center justify-center space-x-2 bg-accent-500 hover:bg-accent-600 text-white py-2.5 rounded-xl font-medium transition-all"
              >
                <FaPhoneAlt />
                <span>Call Driver</span>
              </button>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 py-2.5 rounded-xl font-medium">
            <span>Currently Unavailable</span>
          </div>
        )}
        <Link
          to={`/driver/${_id}`}
          className="px-4 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
        >
          Details
        </Link>
      </div>
    </div>
  );
};

export default DriverCard;
