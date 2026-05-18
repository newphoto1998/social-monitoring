import React, { use, useState } from 'react';
import Sidebar from '../shared/backend/Sidebar';
import Navbar from '../shared/backend/navbar_backend';

import { Outlet, useLocation } from 'react-router-dom';
import  Breadcrumbs from '../shared/Breadcrumbs';


const BackendLayout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const path = useLocation().pathname;

 
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
          { /* dashboard หน้าแรกไม่ต้องมี Breadcrumbs */}
            {path !== "/bos/dashboard" && <Breadcrumbs />}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
         <Outlet/>
        </main>
      </div>
    </div>
  );
};

export default BackendLayout;