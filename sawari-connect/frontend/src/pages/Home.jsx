import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaSearch, FaPhoneAlt, FaStar, FaShieldAlt, FaUsers } from 'react-icons/fa';
import { HiArrowRight, HiLocationMarker } from 'react-icons/hi';
import SearchBar from '../components/SearchBar';
import DriverCard from '../components/DriverCard';
import { driversAPI } from '../services/api';

const Home = () => {
  const [featuredDrivers, setFeaturedDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedDrivers();
  }, []);

  const fetchFeaturedDrivers = async () => {
    try {
      const response = await driversAPI.getAll({ limit: 4 });
      setFeaturedDrivers(response.data.drivers || []);
    } catch (error) {
      // Use demo data if API is not available
      setFeaturedDrivers([]);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <FaSearch className="text-3xl text-primary-600" />,
      title: 'Search by Route',
      description: 'Find drivers based on your starting point and destination quickly.'
    },
    {
      icon: <FaPhoneAlt className="text-3xl text-accent-500" />,
      title: 'Direct Call',
      description: 'Contact drivers directly. No middleman, no booking hassle.'
    },
    {
      icon: <FaStar className="text-3xl text-yellow-500" />,
      title: 'Ratings & Reviews',
      description: 'Choose trusted drivers based on community ratings and reviews.'
    },
    {
      icon: <FaShieldAlt className="text-3xl text-purple-500" />,
      title: 'Privacy First',
      description: 'Your phone number stays private. Only driver numbers are visible.'
    }
  ];

  const stats = [
    { number: '500+', label: 'Active Drivers' },
    { number: '10K+', label: 'Happy Passengers' },
    { number: '50+', label: 'Routes Covered' },
    { number: '4.8', label: 'Average Rating' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 pt-24 pb-16 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200/30 dark:bg-primary-800/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-200/30 dark:bg-accent-800/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12 md:py-20">
            <div className="inline-flex items-center space-x-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-4 py-2 rounded-full text-sm font-medium mb-6 animate-bounce-soft">
              <FaCar />
              <span>Local Transport Made Easy</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 dark:text-white mb-6 animate-fade-in">
              Find Nearby Drivers{' '}
              <span className="text-primary-600">Instantly</span>
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 animate-fade-in">
              Search local drivers by route and contact them directly. No booking, no payment system - just simple connection.
            </p>

            {/* Search Bar */}
            <div className="animate-slide-up">
              <SearchBar />
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
              <Link to="/search" className="btn-primary flex items-center space-x-2">
                <FaSearch />
                <span>Find a Driver</span>
              </Link>
              <Link to="/driver-register" className="btn-secondary flex items-center space-x-2">
                <FaCar />
                <span>Register as Driver</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-gray-800 border-y border-gray-100 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 dark:text-primary-400">
                  {stat.number}
                </div>
                <div className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              Connect with local drivers in just 3 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Search Route',
                desc: 'Enter your starting point and destination to find available drivers.',
                icon: <HiLocationMarker className="text-4xl text-primary-600" />
              },
              {
                step: '02',
                title: 'Choose Driver',
                desc: 'Browse driver profiles, check ratings, and pick the best one.',
                icon: <FaUsers className="text-4xl text-primary-600" />
              },
              {
                step: '03',
                title: 'Call Directly',
                desc: 'Tap the call button to contact the driver directly on their phone.',
                icon: <FaPhoneAlt className="text-4xl text-primary-600" />
              }
            ].map((item, index) => (
              <div key={index} className="card text-center relative group">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                  {item.step}
                </div>
                <div className="mt-4 mb-4 flex justify-center">{item.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Why Sawari Connect?
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              The simplest way to find local transport
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="card text-center group hover:border-primary-200 dark:hover:border-primary-700 border border-transparent">
                <div className="mb-4 flex justify-center group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Drivers */}
      {featuredDrivers.length > 0 && (
        <section className="py-16 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Top Rated Drivers
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Trusted by the community
                </p>
              </div>
              <Link to="/search" className="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1">
                <span>View All</span>
                <HiArrowRight />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-6">
              {featuredDrivers.map((driver) => (
                <DriverCard key={driver._id} driver={driver} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Are You a Driver?
          </h2>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">
            Register your profile, add your route, and start getting calls from passengers looking for rides on your route.
          </p>
          <Link to="/driver-register" className="inline-flex items-center space-x-2 bg-white text-primary-700 font-bold py-3 px-8 rounded-xl hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
            <FaCar />
            <span>Register Now - It's Free</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
