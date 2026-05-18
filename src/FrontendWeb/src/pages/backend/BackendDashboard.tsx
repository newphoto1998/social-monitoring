import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LabelList
} from 'recharts';
import { 
  Share2, MessageCircle, Heart, Clock, ExternalLink,
  Trophy, TrendingUp, PieChart as PieIcon, Calendar,
  ArrowLeft, Link as LinkIcon, Hash, BarChart3, RefreshCw,
  ChevronRight,
  Database,
  LayoutList
} from 'lucide-react';
import DataExploer_WORD_Page from './DataExplorer/Keyword/DataExploer_WORD_Page';
import DataExploer_URL_Page from './DataExplorer/URL/DataExploer_URL_Page';
import axios from 'axios';

// --- Interfaces & Types ---
interface BotSetting {
  id: number;
  name: string;
  platform: 'PANTIP' | 'FACEBOOK' | 'X (Twitter)';
  mode: 'URL' | 'KEYWORD';
  target: string;
  keyword: string;
  workTime: string;
  status: 'ACTIVE' | 'INACTIVE';
  posts: number;
}

interface SocialPost {
  key: string;
  platForm: string;
  topic: string;
  date: string;
  author: string;
  url: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  mode: 'URL' | 'KEYWORD';
}

interface ChartData {
  name: string;
  value: number;
}

type PageType = 'dashboard' | 'search-keyword' | 'search-url';

export interface ApiResponse {
  botSettings: BotSetting[];
  socialPosts: SocialPost[];
}

const BackendDashboard: React.FC = () => {
  // Navigation State
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  
  // State สำหรับเวลาอัปเดตล่าสุด
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const [bots, setBots] = useState<BotSetting[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAllFeed, setShowAllFeed] = useState(false);


   const fetchData = async () => {
      try {
        setLoading(true);
        // เรียก API เส้นเดียวที่คุณสร้างไว้ใน C#
        const response = await axios.get<ApiResponse>('https://localhost:7097/api/Bot/dashboard');
        setData(response.data);
        setBots(response.data.botSettings);
        setPosts(response.data.socialPosts);
      } catch (err) {
        setError('ไม่สามารถดึงข้อมูลได้');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
 
    
useEffect(() => {
   
    fetchData();
  }, []);



  // ตั้งค่าเวลาครั้งแรกเมื่อ Load หน้า
  useEffect(() => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('th-TH', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
    setLastUpdated(timeString);
  }, []);


  const rankingData = useMemo(() => {
    return [...posts]
      .map(p => ({ ...p, totalEng: p.likes + p.comments + p.shares }))
      .sort((a, b) => b.totalEng - a.totalEng)
      .slice(0, 5);
  }, [posts]);

   // ฟังก์ชันช่วยเหลือในการแปลงวันที่ไทยเป็นวัตถุ Date เพื่อการเปรียบเทียบ
  const parseThaiDate = (dateStr: string) => {
    const months: Record<string, number> = {
      'ม.ค.': 0, 'ก.พ.': 1, 'มี.ค.': 2, 'เม.ย.': 3, 'พ.ค.': 4, 'มิ.ย.': 5,
      'ก.ค.': 6, 'ส.ค.': 7, 'ก.ย.': 8, 'ต.ค.': 9, 'พ.ย.': 10, 'ธ.ค.': 11
    };
    const parts = dateStr.split(' ');
    if (parts.length < 3) return new Date(0);
    const day = parseInt(parts[0]);
    const month = months[parts[1]] || 0;
    const year = 2500 + parseInt(parts[2]); // แปลง พ.ศ. ย่อเป็น ค.ศ. (โดยประมาณเพื่อการ sort)
    return new Date(year - 543, month, day);
  };

  const totalEngagementValue = posts.reduce((acc, curr) => acc + curr.likes + curr.comments + curr.shares, 0);
 // 1) ข้อมูลจำนวนโพสต์ของบอทแต่ละตัว
   const botPostsChartData = useMemo<any[]>(() => {
    return bots.map(bot => ({
      name: bot.name,
      โพสต์: bot.posts
    })).sort((a, b) => b.โพสต์ - a.โพสต์);
  }, [bots]);
  // 2) จำนวนบอทรายแพลตฟอร์ม (อันเดิม)
  const platformBotCountData = useMemo<ChartData[]>(() => {
    const counts = bots.reduce((acc: Record<string, number>, bot) => { 
      acc[bot.platform] = (acc[bot.platform] || 0) + 1; 
      return acc; 
    }, {});
    return Object.keys(counts).map(key => ({ 
      name: key, 
      value: counts[key] 
    })).sort((a, b) => b.value - a.value);
  }, [bots]);

  
  // 3) จำนวนโพสต์รวมแต่ละ platform
 const platformPostCountData = useMemo<any[]>(() => {
    const counts = bots.reduce((acc: Record<string, number>, bot) => {
      acc[bot.platform] = (acc[bot.platform] || 0) + bot.posts;
      return acc;
    }, {});
    return Object.keys(counts).map(key => ({
      name: key,
      โพสต์: counts[key]
    })).sort((a, b) => b.โพสต์ - a.โพสต์);
  }, [bots]);



     const visiblePosts = useMemo(() => {
    const sortedPosts = [...posts].sort((a, b) => {
      return parseThaiDate(b.date).getTime() - parseThaiDate(a.date).getTime();
    });
    return showAllFeed ? sortedPosts : sortedPosts.slice(0, 5);
  }, [posts, showAllFeed]);

  const PLATFORM_COLORS = ['#6366f1', '#3b82f6', '#14b8a6', '#f59e0b'];

  // --- หน้าย่อย: ค้นหาด้วยคำ ---
  // const SearchKeywordPage: React.FC = () => (
  //   <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
  //     <button onClick={() => setCurrentPage('dashboard')} className="mb-6 flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold text-sm transition-all">
  //       <ArrowLeft size={16} /> กลับหน้าหลัก
  //     </button>
  //     <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
  //       <div className="flex items-center gap-3 mb-6">
  //         <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Hash size={24} /></div>
  //         <div>
  //           <h2 className="text-xl font-bold">ประวัติการค้นหาด้วยคำค้นหา (Keyword)</h2>
  //           <p className="text-slate-400 text-sm italic font-medium">รวมข้อมูลโพสต์ทั้งหมดที่บอทเก็บมาจากคีย์เวิร์ดที่ตั้งไว้</p>
  //         </div>
  //       </div>
  //       <div className="p-12 border-2 border-dashed border-slate-100 rounded-3xl text-center">
  //         <p className="text-slate-400 font-medium">ตารางสรุปข้อมูลตาม Keyword จะแสดงผลที่นี่...</p>
  //       </div>
  //     </div>
  //   </div>
  // );

  // // --- หน้าย่อย: ค้นหาด้วย URL ---
  // const SearchURLPage: React.FC = () => (
  //   <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
  //     <button onClick={() => setCurrentPage('dashboard')} className="mb-6 flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold text-sm transition-all">
  //       <ArrowLeft size={16} /> กลับหน้าหลัก
  //     </button>
  //     <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
  //       <div className="flex items-center gap-3 mb-6">
  //         <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl"><LinkIcon size={24} /></div>
  //         <div>
  //           <h2 className="text-xl font-bold">ประวัติการค้นหาด้วย URL</h2>
  //           <p className="text-slate-400 text-sm italic font-medium">รวมข้อมูลโพสต์ทั้งหมดที่บอทติดตามจากลิงก์เฉพาะเจาะจง</p>
  //         </div>
  //       </div>
  //       <div className="p-12 border-2 border-dashed border-slate-100 rounded-3xl text-center">
  //         <p className="text-slate-400 font-medium">ตารางสรุปข้อมูลตาม URL จะแสดงผลที่นี่...</p>
  //       </div>
  //     </div>
  //   </div>
  // );

  // --- หน้า Dashboard หลัก ---
  const DashboardView: React.FC = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-500">
      
      {/* ส่วนที่ 1: กราฟสถิติจำนวนโพสต์รายตัว และจำนวนบอท */}
      <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* 1) บอทแต่ละตัวดูดไปแล้วกี่โพสต์ */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-rose-600 font-bold uppercase text-xs tracking-wider">
              <TrendingUp size={18} /> จำนวนโพสต์รายบอท
            </div>
          </div>
          <div className="flex-1 w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={botPostsChartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} width={80} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="โพสต์" fill="#fb7185" radius={[0, 4, 4, 0]} barSize={20}>
                  <LabelList dataKey="โพสต์" position="right" style={{ fontSize: '10px', fontWeight: 'bold', fill: '#1e293b' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2) จำนวนบอทรายแพลตฟอร์ม (อันเดิม) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-indigo-600 font-bold uppercase text-xs tracking-wider">
              <PieIcon size={18} /> จำนวนบอทรายแพลตฟอร์ม
            </div>
          </div>
          <div className="flex-1 w-full relative min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={platformBotCountData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {platformBotCountData.map((_entry, i) => (<Cell key={`cell-bot-${i}`} fill={PLATFORM_COLORS[i % PLATFORM_COLORS.length]} stroke="none" />))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-800">{bots.length}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">บอททั้งหมด</span>
            </div>
          </div>
          <div className="flex justify-center flex-wrap gap-3 mt-2">
            {platformBotCountData.map((entry, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PLATFORM_COLORS[i % PLATFORM_COLORS.length] }}></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3) แต่ละ Platform มีทั้งหมดกี่โพสต์ */}
        
        {/* 3) แต่ละ Platform มีทั้งหมดกี่โพสต์ (แก้ไขการดึงข้อมูลจาก value เป็น โพสต์) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-emerald-600 font-bold uppercase text-xs tracking-wider">
              <LayoutList size={18} /> โพสต์รวมรายแพลตฟอร์ม
            </div>
          </div>
          <div className="flex-1 w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformPostCountData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: '#64748b' }} dy={10} />
                <YAxis hide />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="โพสต์" radius={[4, 4, 0, 0]} barSize={35}>
                  {platformPostCountData.map((_entry, index) => (<Cell key={`cell-platform-post-${index}`} fill={PLATFORM_COLORS[index % PLATFORM_COLORS.length]} />))}
                  <LabelList dataKey="โพสต์" position="top" style={{ fontSize: '10px', fontWeight: 'bold', fill: '#1e293b' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ส่วนที่ 2: Top Ranking & Latest Feed */}
      <div className="lg:col-span-4 flex flex-col gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-6 text-yellow-600 font-bold uppercase text-xs tracking-wider">
            <Trophy size={18} /> 5 อันดับยอดนิยม
          </div>
          <div className="space-y-4">
            {rankingData.map((item, index) => (
              <a 
                key={item.key} 
                href={item.url} 
                target="_blank" 
                rel="noreferrer"
                className="group block p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-indigo-400 hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold ${index === 0 ? 'bg-yellow-400 text-white' : 'bg-slate-200 text-slate-500'}`}>{index + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate group-hover:text-indigo-600">{item.topic}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-[10px] text-indigo-600 font-bold uppercase">{item.platForm}</p>
                      <p className="text-[10px] text-slate-400 font-medium">Engage: {item.totalEng.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-500"><TrendingUp size={16} /></div>
              ไทม์ไลน์ข้อมูลล่าสุด (Feed)
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {visiblePosts.map((post) => (
              <div key={post.key} className="p-6 hover:bg-slate-50/80 transition-all group">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-32 flex-shrink-0 flex md:flex-col justify-between md:justify-start gap-2">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full text-center ${post.platForm === 'PANTIP' ? 'bg-indigo-600 text-white' : post.platForm === 'FACEBOOK' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}>{post.platForm}</span>
                    <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1"><Clock size={12} /> {post.date}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h5 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors line-clamp-1">{post.topic}</h5>
                      <a href={post.url} target="_blank" rel="noreferrer" className="text-slate-300 hover:text-indigo-600 p-1"><ExternalLink size={16} /></a>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 mb-4 italic"><span>โหมด: <span className="text-slate-800 font-bold uppercase">{post.mode}</span> | โพสต์โดย: <span className="text-slate-800 font-bold">{post.author}</span></span></div>
                    <div className="flex flex-wrap items-center gap-6 bg-white/50 p-3 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-1.5"><Heart size={14} className="text-rose-500" /><span className="text-xs font-black">{post.likes}</span></div>
                      <div className="flex items-center gap-1.5"><MessageCircle size={14} className="text-sky-500" /><span className="text-xs font-black">{post.comments}</span></div>
                      <div className="flex items-center gap-1.5"><Share2 size={14} className="text-emerald-500" /><span className="text-xs font-black">{post.shares}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 bg-slate-50/50">
            <button 
              onClick={() => setShowAllFeed(!showAllFeed)}
              className="w-full py-3 bg-white border border-slate-200 rounded-xl text-[11px] font-black text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 uppercase"
            >
              {showAllFeed ? 'ย่อหน้าแสดงผล' : 'ดู Feed ทั้งหมด'} <ChevronRight size={14} className={`transition-transform ${showAllFeed ? 'rotate-90' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
    {loading && (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="text-center">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
          </div>
          <p className="mt-2 text-sm text-gray-600">กําลังโหลดข้อมูล...</p>
        </div>
      </div>
    )}
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-900">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div onClick={() => setCurrentPage('dashboard')} className="cursor-pointer group">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">ระบบวิเคราะห์ข้อมูลโซเชียล</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-1">
            <p className="text-slate-500 text-sm flex items-center gap-2 font-medium">
              {currentPage === 'dashboard' ? <><Calendar size={14} /> ข้อมูลภาพรวมวันนี้</> : <><ArrowLeft size={14} /> กลับสู่หน้าแดชบอร์ดหลัก</>}
            </p>
            {currentPage === 'dashboard' && (
              <div className="flex items-center gap-2 text-indigo-500 bg-indigo-50 px-2.5 py-0.5 rounded-full text-[10px] font-black border border-indigo-100">
                <RefreshCw size={10} className="animate-spin-slow" /> 
                อัปเดตล่าสุด: {lastUpdated} น.
              </div>
            )}
          </div>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></div>
          เชื่อมต่อบอทเรียลไทม์
        </div>
      </div>

      {/* Metric Cards */}
      {currentPage === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-in fade-in duration-500">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">บอททั้งหมด</p>
            <h3 className="text-3xl font-bold mt-1 text-slate-900">{bots.length}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">โพสต์ที่เก็บมาได้</p>
            <h3 className="text-3xl font-bold mt-1 text-emerald-600">{posts.length}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">การตอบรับรวม</p>
            <h3 className="text-3xl font-bold mt-1 text-rose-600">{(totalEngagementValue / 1000).toFixed(1)}K</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">แพลตฟอร์มหลัก</p>
            <h3 className="text-3xl font-bold mt-1 text-sky-600">FACEBOOK</h3>
          </div>
        </div>
      )}

      {/* Dynamic Content Switching */}
      {currentPage === 'dashboard' && <DashboardView />}
      {currentPage === 'search-keyword' && <DataExploer_WORD_Page />}
      {currentPage === 'search-url' && <DataExploer_URL_Page />}
      
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
    </>
  );
};

export default BackendDashboard;