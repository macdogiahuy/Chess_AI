import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoginRegister from './LoginRegister';

interface NavigationProps {
  onProfileClick?: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ onProfileClick }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link to="/" className="text-xl font-bold">
            Chess App
          </Link>
          <div className="hidden md:flex space-x-4">
            <Link to="/play" className="hover:text-purple-300">
              Play
            </Link>
            <Link to="/analyze" className="hover:text-purple-300">
              Analyze
            </Link>
            <Link to="/learn" className="hover:text-purple-300">
              Learn
            </Link>
            <Link to="/tournaments" className="hover:text-purple-300">
              Tournaments
            </Link>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {isAuthenticated ? (
            <div className="relative">
              <button
                className="flex items-center space-x-2 focus:outline-none"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <img
                  src={
                    user?.avatarUrl ||
                    'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'
                  }
                  alt="Profile"
                  className="w-8 h-8 rounded-full"
                />
                <span className="hidden md:inline">{user?.username}</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={showUserMenu ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'}
                  />
                </svg>
              </button>

              {/* User dropdown menu */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onProfileClick) onProfileClick();
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Profile
                  </button>
                  <Link
                    to="/settings"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setShowUserMenu(false)}
                  >
                    Settings
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-md"
              onClick={() => setShowLoginModal(true)}
            >
              Sign In
            </button>
          )}

          {/* Mobile menu button */}
          <button className="md:hidden focus:outline-none">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <LoginRegister
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />
      )}
    </nav>
  );
};

export default Navigation;
