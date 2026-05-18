import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  LayoutDashboard,
  Settings,
  LogOut,
  BarChart3,
  ShieldCheck,
  Zap,
  Globe,
  Bell,
  Search,
  MoreVertical,
  Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
export default function App() {
    const navigation = useNavigate();
  
  // --- State Management ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // --- Handlers ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsLoggedIn(true);
    }, 1000);
    navigation('/bos/dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <div className="min-h-screen antialiased text-slate-700 bg-[#F9FAFB] selection:bg-blue-100 selection:text-blue-900">
      {!isLoggedIn ? (
        /* --- Super Clean Login Section --- */
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white p-10 md:p-12 rounded-3xl border border-slate-200/60 shadow-sm relative overflow-hidden">
            {/* Subtle Gradient Decor */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 blur-3xl"></div>
            
            {/* Simple Header */}
            <div className="text-center mb-10 relative z-10">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-2xl mb-5 shadow-lg shadow-blue-100">
                <BarChart3 size={28} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Social Intel</h2>
              <p className="text-slate-400 text-sm mt-2">จัดการข้อมูลโซเชียลของคุณอย่างอัจฉริยะ</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5 relative z-10">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 ml-1">ชื่อผู้ใช้งาน</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-300 group-focus-within:text-blue-500 transition-colors">
                    <User size={18} />
                  </div>
                  <input 
                    type="text" 
                    required
                    placeholder="Username"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="text-xs font-semibold text-slate-500">รหัสผ่าน</label>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-300 group-focus-within:text-blue-500 transition-colors">
                    <Lock size={18} />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required
                    placeholder="Password"
                    className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-sm"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-300 hover:text-blue-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 mt-4 active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>เข้าสู่ระบบ <ArrowRight size={18} /></>
                )}
              </button>
            </form>

            <div className="mt-10 flex justify-center gap-6 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default">
              <ShieldCheck size={18}  />
              <Zap size={18}  />
              <Globe size={18}  />
            </div>
          </div>
        </div>
      ) : (
        /* --- Enhanced Clean Dashboard Section --- */
        <div className="max-w-6xl mx-auto p-6 md:p-10">
          {/* Top Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm relative group">
                <LayoutDashboard size={26} />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">ระบบวิเคราะห์ข้อมูล</h1>
                <div className="flex items-center gap-2 text-slate-400 text-xs mt-1 font-medium">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  ระบบกำลังทำงานตามปกติ
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="relative hidden lg:block mr-2">
                 <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                 <input type="text" placeholder="ค้นหาข้อมูล..." className="pl-9 pr-4 py-2 bg-slate-100 border-transparent rounded-xl text-xs w-48 focus:bg-white focus:border-blue-200 outline-none transition-all" />
              </div>
              <button className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-blue-600 rounded-xl shadow-sm transition-all relative">
                <Bell size={20} />
                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
              </button>
              <div className="w-px h-6 bg-slate-200 mx-1"></div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2.5 bg-white border border-red-100 text-red-600 text-sm font-bold rounded-xl hover:bg-red-50 transition-all shadow-sm"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">ออกจากระบบ</span>
              </button>
            </div>
          </div>

          {/* Minimal Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {[
              { label: 'บอทที่ทำงาน', value: '1,248', icon: <Activity size={18} />, color: 'text-blue-600', trend: '+12%' },
              { label: 'ข้อมูลวันนี้', value: '45.2K', icon: <BarChart3 size={18} />, color: 'text-indigo-600', trend: '+5%' },
              { label: 'ความแม่นยำ', value: '99.9%', icon: <ShieldCheck size={18} />, color: 'text-emerald-600', trend: 'Stable' }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:border-blue-100 transition-all group">
                <div className={`w-10 h-10 bg-slate-50 ${stat.color} rounded-xl flex items-center justify-center mb-6`}>
                  {stat.icon}
                </div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-3xl font-bold text-slate-900">{stat.value}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stat.trend.includes('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                    {stat.trend}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Main Content Area - Tabs & List */}
          <div className="bg-white rounded-[2rem] border border-slate-200/60 shadow-sm overflow-hidden">
             <div className="flex items-center justify-between px-8 py-6 border-b border-slate-50">
                <div className="flex gap-6">
                  {['overview', 'active_bots', 'logs'].map((tab) => (
                    <button 
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`text-sm font-bold transition-all relative pb-1 capitalize ${activeTab === tab ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      {tab.replace('_', ' ')}
                      {activeTab === tab && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-full"></span>}
                    </button>
                  ))}
                </div>
                <button className="text-slate-300 hover:text-slate-600 transition-colors">
                  <MoreVertical size={18} />
                </button>
             </div>
             
             <div className="p-8">
                <div className="flex flex-col gap-4">
                   {[1, 2, 3].map((item) => (
                      <div key={item} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-white transition-all group">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                               <Zap size={16} />
                            </div>
                            <div>
                               <p className="text-sm font-bold text-slate-800">Bot Instance #{item}042</p>
                               <p className="text-xs text-slate-400">อัปเดตเมื่อ 2 นาทีที่แล้ว</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <span className="text-xs font-bold text-slate-400">98% Success</span>
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}