import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { HiMenu, HiX, HiSun, HiMoon, HiUser, HiLogout } from 'react-icons/hi';
import { FaCar } from 'react-icons/fa';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowProfile(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'driver') return '/driver-dashboard';
    return '/passenger-dashboard';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <FaCar className="text-2xl text-primary-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Sawari<span className="text-primary-600">Connect</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors">
              Home
            </Link>
            <Link to="/search" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors">
              Find Driver
            </Link>
            <Link to="/faq" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors">
              FAQ
            </Link>
            <Link to="/contact" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors">
              Contact
            </Link>

            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {darkMode ? <HiSun className="text-xl" /> : <HiMoon className="text-xl" />}
            </button>

            {/* Auth buttons */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setShowProfile(!showProfile)}
                  className="flex items-center space-x-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-4 py-2 rounded-xl font-medium hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                >
                  <HiUser className="text-lg" />
                  <span>{user?.name?.split(' ')[0] || 'User'}</span>
                </button>

                {showProfile && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-2 animate-slide-down">
                    <Link
                      to={getDashboardLink()}
                      onClick={() => setShowProfile(false)}
                      className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                    >
                      <HiLogout />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700 transition-colors">
                  Login
                </Link>
                <Link to="/driver-register" className="btn-primary text-sm py-2 px-4">
                  Driver Registration
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
            >
              {darkMode ? <HiSun /> : <HiMoon />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
            >
              {isOpen ? <HiX className="text-xl" /> : <HiMenu className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-700 animate-slide-down">
            <div className="flex flex-col space-y-3">
              <Link to="/" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium py-2">
                Home
              </Link>
              <Link to="/search" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium py-2">
                Find Driver
              </Link>
              <Link to="/faq" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium py-2">
                FAQ
              </Link>
              <Link to="/contact" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium py-2">
                Contact
              </Link>

              {isAuthenticated ? (
                <>
                  <Link to={getDashboardLink()} onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium py-2">
                    Dashboard
                  </Link>
                  <button onClick={handleLogout} className="text-left text-red-600 font-medium py-2">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)} className="text-primary-600 font-medium py-2">
                    Login
                  </Link>
                  <Link to="/driver-register" onClick={() => setIsOpen(false)} className="btn-primary text-center text-sm py-2">
                    Driver Registration
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
