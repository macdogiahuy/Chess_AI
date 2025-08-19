import React, { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import App from './App';
import Navigation from './components/Navigation';
import UserProfile from './components/UserProfile';
import { AuthProvider } from './contexts/AuthContext';

const AppWithAuth: React.FC = () => {
  const [showProfile, setShowProfile] = useState(false);

  return (
    <AuthProvider>
      <DndProvider backend={HTML5Backend}>
        <Router>
          <div className="flex flex-col h-screen">
            <Navigation onProfileClick={() => setShowProfile(true)} />

            <div className="flex-grow">
              {showProfile ? (
                <UserProfile onClose={() => setShowProfile(false)} />
              ) : (
                <Routes>
                  <Route path="/" element={<App />} />
                  {/* Add more routes as needed */}
                </Routes>
              )}
            </div>

            <footer className="bg-gray-800 text-white text-center p-2 text-sm">
              &copy; {new Date().getFullYear()} Chess App - All Rights Reserved
            </footer>
          </div>
        </Router>
      </DndProvider>
    </AuthProvider>
  );
};

export default AppWithAuth;
