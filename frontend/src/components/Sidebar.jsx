import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Film, User, PlusSquare } from 'lucide-react';

const Sidebar = ({ onCreateClick }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 flex items-center justify-around z-50 md:top-0 md:bottom-auto md:left-0 md:h-screen md:w-64 md:border-t-0 md:border-r md:flex-col md:justify-start md:items-start md:p-6 md:gap-8">
      <div className="hidden md:block text-2xl font-bold font-serif my-4 tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
        InstaLocal
      </div>

      <nav className="flex w-full justify-around md:flex-col md:gap-4 md:justify-start">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 transition-colors w-full ${
              isActive ? 'font-bold text-black' : 'text-gray-600'
            }`
          }
        >
          <Home size={24} />
          <span className="hidden md:inline text-sm">Home</span>
        </NavLink>

        <NavLink
          to="/reels"
          className={({ isActive }) =>
            `flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 transition-colors w-full ${
              isActive ? 'font-bold text-black' : 'text-gray-600'
            }`
          }
        >
          <Film size={24} />
          <span className="hidden md:inline text-sm">Reels</span>
        </NavLink>

        <button
          onClick={onCreateClick}
          className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 transition-colors w-full text-left text-gray-600"
        >
          <PlusSquare size={24} />
          <span className="hidden md:inline text-sm">Create</span>
        </button>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 transition-colors w-full ${
              isActive ? 'font-bold text-black' : 'text-gray-600'
            }`
          }
        >
          <User size={24} />
          <span className="hidden md:inline text-sm">Profile</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;
