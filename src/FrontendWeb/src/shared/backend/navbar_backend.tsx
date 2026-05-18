import React from 'react';
import { Menu, Bell, Search, User } from 'lucide-react';

const Navbar = ({ toggleSidebar }:any) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 hover:bg-gray-100 rounded-lg lg:hidden"
        >
          <Menu size={24} className="text-gray-600" />
        </button>
        
      
      </div>

      <div className="flex items-center gap-3 lg:gap-5">
        {/* <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button> */}
        
        <div className="h-8 w-[1px] bg-gray-200 mx-2 hidden sm:block"></div>
        
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-gray-700 leading-none">Admin User</p>
            <p className="text-xs text-gray-400 mt-1">Super Admin</p>
          </div>
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <User size={20} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;