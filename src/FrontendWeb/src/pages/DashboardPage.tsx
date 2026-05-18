import React, { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { 
  Bot, Globe, Activity, Facebook, MessageSquare, 
  Search, Award, TrendingUp, PieChart as PieIcon, 
  Layers, Zap, ArrowUpRight
} from 'lucide-react';

// --- Interfaces ---
interface BotStatus {
  id: number;
  name: string;
  platform: 'Facebook' | 'Pantip';
  source: string;
  status: 'Running' | 'Success' | 'Error';
  lastRun: string;
}

interface Metric {
  label: string;
  value: string;
  trend: string;
}

interface ChartPoint {
  time: string;
  engagement: number;
  posts: number;
}

interface PostRanking {
  id: number;
  title: string;
  engagement: number;
  type: string;
  author: string;
}

interface PlatformData {
  metrics: Metric[];
  timeSeries: ChartPoint[];
  distribution: { name: string; value: number }[];
  ranking: PostRanking[];
  color: string;
}

// --- Mock Data ---
const BOTS: BotStatus[] = [
  { id: 1, name: "Alpha-Scraper", platform: "Facebook", source: "fb.com/groups/coding", status: "Running", lastRun: "2m ago" },
  { id: 2, name: "Beta-Monitor", platform: "Pantip", source: "pantip.com/tag/it", status: "Success", lastRun: "15m ago" },
  { id: 3, name: "Gamma-Bot", platform: "Facebook", source: "fb.com/page/ai-news", status: "Error", lastRun: "1h ago" },
];

const DATA: Record<string, PlatformData> = {
  Facebook: {
    color: "#3b82f6",
    metrics: [
      { label: 'Total Engagement', value: '42.8K', trend: '+14.2%' },
      { label: 'Avg. Reach', value: '15.2K', trend: '+5.7%' }
    ],
    timeSeries: [
      { time: '00:00', engagement: 400, posts: 2 }, { time: '04:00', engagement: 1200, posts: 5 },
      { time: '08:00', engagement: 4500, posts: 12 }, { time: '12:00', engagement: 3800, posts: 10 },
      { time: '16:00', engagement: 7200, posts: 18 }, { time: '20:00', engagement: 9100, posts: 22 }
    ],
    distribution: [{ name: 'Video', value: 45 }, { name: 'Photo', value: 35 }, { name: 'Link', value: 20 }],
    ranking: [
      { id: 1, title: "สรุปฟีเจอร์ใหม่ React 19 ใน 5 นาที", engagement: 15400, type: "Video", author: "DevMaster" },
      { id: 2, title: "แจก Roadmap การเรียน Data Science 2026", engagement: 12100, type: "Photo", author: "AiTh" },
      { id: 3, title: "ทำไมบริษัทใหญ่ถึงเลิกใช้ Microservices?", engagement: 9800, type: "Link", author: "TechTalk" }
    ]
  },
  Pantip: {
    color: "#a855f7",
    metrics: [
      { label: 'Total Topics', value: '1.4K', trend: '+2.1%' },
      { label: 'Avg. Comments', value: '285', trend: '+18.4%' }
    ],
    timeSeries: [
      { time: '00:00', engagement: 50, posts: 1 }, { time: '04:00', engagement: 200, posts: 2 },
      { time: '08:00', engagement: 1500, posts: 8 }, { time: '12:00', engagement: 2200, posts: 11 },
      { time: '16:00', engagement: 1800, posts: 9 }, { time: '20:00', engagement: 3100, posts: 15 }
    ],
    distribution: [{ name: 'กระทู้คำถาม', value: 65 }, { name: 'กระทู้รีวิว', value: 25 }, { name: 'กระทู้ข่าว', value: 10 }],
    ranking: [
      { id: 1, title: "[CR] รีวิวเที่ยวน่านหน้าฝน งบ 2,500 บาท เอาอยู่!", engagement: 4200, type: "กระทู้รีวิว", author: "Backpacker" },
      { id: 2, title: "ขอคำแนะนำเลือกซื้อ Laptop สำหรับเขียนโปรแกรมงบ 3 หมื่น", engagement: 3100, type: "กระทู้คำถาม", author: "NewbieDev" },
      { id: 3, title: "[ข่าวสาร] รัฐบาลประกาศนโยบาย Digital Wallet ใหม่", engagement: 2500, type: "กระทู้ข่าว", author: "NewsCenter" }
    ]
  }
};

const DashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Facebook' | 'Pantip'>('Facebook');
  const currentData = DATA[activeTab];
  const PIE_COLORS = [currentData.color, '#6366f1', '#f43f5e', '#10b981'];

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-10 space-y-10 bg-[#f8fafc] min-h-screen">
      
      {/* --- Section 1: Bot Inventory (Horizontal Scrollable) --- */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Bot size={20} />
            </div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">System Bot Inventory</h2>
          </div>
          <button className="text-sm font-bold text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-xl transition">Manage All Bots</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BOTS.map((bot) => (
            <div key={bot.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-1.5 h-full ${bot.platform === 'Facebook' ? 'bg-blue-500' : 'bg-purple-500'}`} />
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-xl ${bot.platform === 'Facebook' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                      {bot.platform === 'Facebook' ? <Facebook size={18} /> : <MessageSquare size={18} />}
                   </div>
                   <div>
                      <h4 className="font-bold text-slate-800 leading-none mb-1">{bot.name}</h4>
                      <p className="text-[10px] text-slate-400 font-medium truncate w-40">{bot.source}</p>
                   </div>
                </div>
                <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${
                  bot.status === 'Running' ? 'bg-green-100 text-green-600 animate-pulse' : 'bg-slate-100 text-slate-500'
                }`}>
                  {bot.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- Section 2: Main Content Control --- */}
      <div className="flex flex-col lg:flex-row justify-between items-end gap-6 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Platform Analytics</h1>
          <p className="text-slate-500 font-medium mt-1">เปรียบเทียบและวิเคราะห์ข้อมูลจากแพลตฟอร์มต่างๆ แบบ Real-time</p>
        </div>
        <div className="flex bg-slate-200/50 p-1.5 rounded-2xl gap-1">
          {Object.keys(DATA).map((p) => (
            <button
              key={p}
              onClick={() => setActiveTab(p as 'Facebook' | 'Pantip')}
              className={`px-8 py-3 rounded-xl text-sm font-black transition-all ${
                activeTab === p ? 'bg-white text-slate-900 shadow-xl scale-105' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* --- Section 3: Visual Analytics Grid --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Metric Cards (Left Column) */}
        <div className="lg:col-span-3 space-y-6">
          {currentData.metrics.map((m, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 group hover:border-indigo-200 transition-all">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">{m.label}</p>
              <h3 className="text-4xl font-black text-slate-900 mb-2">{m.value}</h3>
              <span className="inline-flex items-center gap-1 text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold">
                {m.trend} <TrendingUp size={12} />
              </span>
            </div>
          ))}

          {/* Donut Chart Box */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
             <div className="flex items-center gap-2 mb-6">
                <PieIcon size={18} className="text-slate-400" />
                <h3 className="font-bold text-slate-800">Content Share</h3>
             </div>
             <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={currentData.distribution} innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                      {currentData.distribution.map((_, index) => (
                        <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="mt-4 space-y-2">
                {currentData.distribution.map((d, i) => (
                  <div key={i} className="flex justify-between items-center text-xs">
                    <span className="flex items-center gap-2 text-slate-500 font-medium">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }}></span> {d.name}
                    </span>
                    <span className="font-bold text-slate-800">{d.value}%</span>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Main Charts & Table (Right Columns) */}
        <div className="lg:col-span-9 space-y-8">
          
          {/* Large Area Chart */}
          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                <Activity className="text-indigo-600" /> Activity Time Series
              </h3>
              <div className="flex gap-2 text-[10px] font-bold">
                <span className="flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-lg">LIVE UPDATES</span>
              </div>
            </div>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentData.timeSeries}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={currentData.color} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={currentData.color} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={15} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="engagement" 
                    stroke={currentData.color} 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#colorValue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* TOP ENGAGEMENT RANKING TABLE */}
          <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                  <Award className="text-amber-500" /> Viral Posts Ranking
                </h3>
                <p className="text-sm text-slate-400 font-medium">จัดอันดับโพสต์ที่มียอดความสนใจสูงสุด</p>
              </div>
              <button className="bg-white border border-slate-200 p-2.5 rounded-2xl hover:bg-slate-50 shadow-sm transition">
                <Search size={18} className="text-slate-400" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-[10px] uppercase tracking-[0.15em] font-black text-slate-400">
                  <tr>
                    <th className="px-10 py-5">Rank</th>
                    <th className="px-6 py-5">Content Details</th>
                    <th className="px-6 py-5 text-center">Platform Type</th>
                    <th className="px-6 py-5 text-right">Engagement</th>
                    <th className="px-10 py-5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {currentData.ranking.map((post, index) => (
                    <tr key={post.id} className="group hover:bg-indigo-50/30 transition-all cursor-pointer">
                      <td className="px-10 py-6">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-lg ${
                          index === 0 ? 'bg-amber-100 text-amber-600 shadow-inner' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {index + 1}
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <p className="text-sm font-black text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">{post.title}</p>
                        <p className="text-xs text-slate-400 font-medium mt-1">by {post.author}</p>
                      </td>
                      <td className="px-6 py-6 text-center">
                        <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-black text-slate-500 uppercase">
                          {post.type}
                        </span>
                      </td>
                      <td className="px-6 py-6 text-right">
                        <span className="text-base font-black text-slate-900">{post.engagement.toLocaleString()}</span>
                        <div className="text-[10px] text-emerald-500 font-bold">Interactions</div>
                      </td>
                      <td className="px-10 py-6 text-right">
                        <div className="bg-slate-100 p-2 rounded-xl inline-block group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <ArrowUpRight size={16} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;