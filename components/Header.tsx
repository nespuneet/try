
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };
  
  const getDashboardPath = () => {
      if (!user) return '/';
      return user.role === Role.ADMIN ? '/admin' : '/expert';
  }

  return (
    <header className="bg-[#2E2E2E] sticky top-0 z-50 shadow-lg shadow-black/20">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl sm:text-3xl font-bold text-white hover:text-red-500 transition-colors duration-300">
          SchoolAdda.in
        </Link>
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <Link
                to={getDashboardPath()}
                className="text-white hover:text-red-500 transition-colors hidden sm:block"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white font-bold py-2 px-4 rounded-md hover:bg-red-700 transition-all duration-300 transform hover:scale-105"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-red-600 text-white font-bold py-2 px-4 rounded-md hover:bg-red-700 transition-all duration-300 transform hover:scale-105"
            >
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};
