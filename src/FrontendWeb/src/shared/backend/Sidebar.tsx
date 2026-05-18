import React, { useMemo, useState } from "react";
import {
  LayoutDashboard,
  Bot,
  Settings,
  Users,
  Activity,
  X,
  LogOut,
  Database,
  ChevronDown,
  Calendar,
  PlusCircle,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

interface MenuItem {
  id: string;
  icon: React.ReactNode; // แก้ Error: Type 'Element' is not assignable to type 'string'
  label: string;
  path?: string; // เก็บ path ไว้สำหรับ navigate และ check active
  subItems?: SubMenuItem[];
}

interface SubMenuItem {
  label: string;
  path: string;
}
const Sidebar = ({ isOpen, toggleSidebar }: any) => {
  const navigation = useNavigate();
  const location = useLocation();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);


  const menuItems : MenuItem[] = [
    { 
      id: "dashboard",
      icon: <LayoutDashboard size={20} />,
      label: "Dashboard",
      path: "/bos/dashboard",
    },
    {
      id: "task-schedule",
      icon: <Calendar size={20} />,
      label: "Task Scheduler",
      path: "/bos/task-schedule",
    },
    // {
    //   id: "workflow-builder",
    //   icon: <PlusCircle size={20} />,
    //   label: "Workflow Builder",
    //   path: "/bos/task-schedule/add-task",
    // },
    {
      id: "bot-control",
      icon: <Bot size={20} />,
      label: "Bot Control",
       subItems: [
        {
          label: "Task Control",
          path: "/bos/task-control",
        },
        {
          label: "Bot Control",
          path: "/bos/bot-control",
        },
      ],
   
    },
    {
      id: "data-explorer",
      icon: <Database size={20} />,
      label: "Data Explorer",
      subItems: [
        {
          label: "By URL",
          path: "/bos/data-explorer/by-url",
        },
        {
          label: "By Keyword",
          path: "/bos/data-explorer/by-keyword",
        },
      ],
    },
    {
      id: "config",
      icon: <Settings size={20} />,
      label: "Config / Settings",
      path: "/bos/config",
    },
  ];

  
 const activeMenuId = useMemo(() => {
    return menuItems.reduce((acc, item) => {
      return location.pathname.startsWith(item.path!) ? item.id : acc;
    }, "");
  }, [location.pathname]);

  const handleLogout = () => {
    navigation("/dashboard");
  };



  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Bot size={20} color="white" />
            </div>
            <span className="text-xl font-bold tracking-wider">SocialBot</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="mt-6 px-4 space-y-2 flex-1">
      {menuItems.map((item) => {
        const isActive = activeMenuId === item.id;

        return (
          <div key={item.id}>
            <a
              onClick={() => {
                // ✅ แก้ไขตรงนี้: ใช้ navigate() เพื่อเปลี่ยนหน้า
                if (!item.subItems) {
                  navigation(item.path!); 
                } else {
                  setOpenMenuId(openMenuId === item.id ? null : item.id);
                }
              }}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer
                ${isActive ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:bg-slate-800 hover:text-white"}
              `}
            >
              {item.icon}
              <span className="font-medium flex-1">{item.label}</span>
              {item.subItems && (
                <ChevronDown size={16} className={`transition-transform ${openMenuId === item.id ? "rotate-180" : ""}`} />
              )}
            </a>

            {/* Submenu (ถ้ามี) */}
            {item.subItems && openMenuId === item.id && (
              <div className="mt-1 ml-9 space-y-1">
                {item.subItems.map((sub, idx) => (
                  <a
                    key={idx}
                    onClick={() => navigation(sub.path)} // ✅ Navigate สำหรับ sub-item
                    className={`block px-4 py-2 text-sm rounded-lg transition-all cursor-pointer ${
                      location.pathname === sub.path ? "text-indigo-400 bg-indigo-500/10" : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    {sub.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>

        {/* Logout Section at Bottom */}
        <div className="p-4 border-t border-slate-800 ">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all group"
          >
            <LogOut
              size={20}
              className="group-hover:translate-x-1 transition-transform"
            />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
