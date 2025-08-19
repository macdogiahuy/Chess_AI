import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface UserProfileProps {
  initialUser?: User;
  onClose?: () => void;
}

interface User {
  id?: string;
  username: string;
  email: string;
  rating?: number;
  gamesPlayed?: number;
  wins?: number;
  losses?: number;
  draws?: number;
  avatarUrl?: string;
  joinDate?: string;
  country?: string;
}

const UserProfile: React.FC<UserProfileProps> = ({ initialUser, onClose }) => {
  const { user: authUser, logout } = useAuth();
  const defaultUser: User = {
    username: 'Guest',
    email: 'guest@example.com',
    rating: 1200,
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    avatarUrl: '/images/default-avatar.png',
    joinDate: new Date().toISOString().slice(0, 10),
    country: 'Vietnam',
  };

  // Prepare auth user data if available
  const prepareAuthUser = (): User | null => {
    if (!authUser) return null;

    return {
      username: authUser.username,
      email: authUser.email,
      rating: authUser.rating || 1200,
      gamesPlayed: authUser.gamesPlayed || 0,
      wins: authUser.gamesWon || 0,
      losses: (authUser.gamesPlayed || 0) - (authUser.gamesWon || 0) - 0, // Assuming no draws for simplicity
      draws: 0,
      avatarUrl: authUser.avatarUrl,
      joinDate: authUser.joinDate.toISOString().slice(0, 10),
      country: 'Vietnam', // Default country
    };
  };

  const [user, setUser] = useState<User>(
    initialUser || prepareAuthUser() || defaultUser,
  );
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedUser, setEditedUser] = useState<User>(user);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    !!initialUser || !!authUser,
  );

  // Calculate win rate
  const winRate = user.gamesPlayed
    ? (((user.wins || 0) / user.gamesPlayed) * 100).toFixed(1)
    : '0.0';

  // Handle form changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditedUser({ ...editedUser, [name]: value });
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUser(editedUser);
    setIsEditing(false);
    // Here you would typically call an API to update the user profile
  };

  // Login simulation (in a real app, this would connect to a backend)
  const handleLogin = () => {
    setIsAuthenticated(true);
    setUser({
      ...defaultUser,
      username: 'ChessPlayer',
      email: 'player@example.com',
      rating: 1450,
      gamesPlayed: 42,
      wins: 25,
      losses: 12,
      draws: 5,
    });
  };

  // Logout handler
  const handleLogout = () => {
    logout(); // Gọi logout từ AuthContext
    if (onClose) onClose();
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden max-w-2xl mx-auto">
      {/* Header with close button */}
      <div className="bg-purple-900 text-white p-6 relative">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-2 right-2 text-white hover:text-gray-200"
            aria-label="Close"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
        <div className="flex items-center">
          <div className="mr-4 relative">
            <img
              src={user.avatarUrl || '/images/default-avatar.png'}
              alt={user.username}
              className="w-24 h-24 rounded-full object-cover border-4 border-white"
            />
            {user.country && (
              <span className="absolute bottom-0 right-0 text-xl">
                {user.country === 'Vietnam' ? '🇻🇳' : '🌎'}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user.username}</h2>
            <p className="text-purple-200">
              Joined: {new Date(user.joinDate || '').toLocaleDateString()}
            </p>
            <div className="mt-2 flex items-center">
              <span className="bg-purple-800 rounded-full px-3 py-1 text-sm">
                Rating: {user.rating}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="p-6">
        {!isAuthenticated ? (
          <div className="text-center">
            <p className="mb-4 text-gray-600">
              Please log in to view your profile
            </p>
            <button
              onClick={handleLogin}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
            >
              Log In
            </button>
          </div>
        ) : isEditing ? (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={editedUser.username}
                  onChange={handleChange}
                  className="mt-1 p-2 block w-full border border-gray-300 rounded-md"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={editedUser.email}
                  onChange={handleChange}
                  className="mt-1 p-2 block w-full border border-gray-300 rounded-md"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={editedUser.country}
                  onChange={handleChange}
                  className="mt-1 p-2 block w-full border border-gray-300 rounded-md"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Profile Info
                </h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <span className="ml-2">{user.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Country:</span>
                    <span className="ml-2">{user.country}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-purple-600 hover:text-purple-800"
                  >
                    Edit Profile
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Game Statistics
                </h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-gray-500">Games Played:</span>
                    <span className="ml-2">{user.gamesPlayed}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Win Rate:</span>
                    <span className="ml-2">{winRate}%</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-500">Record:</span>
                    <span className="ml-2">
                      <span className="text-green-600">{user.wins}W</span> /
                      <span className="text-red-600">{user.losses}L</span> /
                      <span className="text-gray-600">{user.draws}D</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Rating History
              </h3>
              <div className="h-32 bg-gray-100 rounded-md flex items-center justify-center">
                <p className="text-gray-500">
                  Rating chart will be displayed here
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-between">
              <button
                onClick={handleLogout}
                className="text-red-600 hover:text-red-800"
              >
                Log Out
              </button>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">
                View Game History
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
