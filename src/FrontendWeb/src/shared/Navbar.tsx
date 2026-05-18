import React from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigation = useNavigate();
  return (
    <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo Section */}
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight">NewDev<span className="text-blue-500">Bot</span></span>
          </div>

          {/* Desktop Menu */}
          {/* <div className="hidden md:flex items-center space-x-8">
            <a href="#dashboard" className="text-sm font-medium hover:text-blue-400 transition">Dashboard</a>
            <a href="#scripts" className="text-sm font-medium hover:text-blue-400 transition">Bot Scripts</a>
            <a href="#logs" className="text-sm font-medium hover:text-blue-400 transition">Activity Logs</a>
          </div> */}

          {/* Login Button */}
          <div>
            <button onClick={() => navigation("/login")} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full text-sm font-semibold transition-all shadow-md active:scale-95">
              เข้าสู่ระบบ
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;