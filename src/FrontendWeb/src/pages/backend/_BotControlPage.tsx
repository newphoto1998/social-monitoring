// import React, { use, useEffect, useMemo, useRef, useState } from "react";
// import { useSignalR } from "../../hook/useSignalR";
// import axios from "axios";
// import {
//    Bot, 
//   Plus, 
//   LogOut, 
//   Search, 
//   LayoutDashboard, 
//   Settings, 
//   Database, 
//   ChevronRight, 
//   Calendar, 
//   Hash, 
//   Link2, 
//   User, 
//   Power, 
//   BarChart3, 
//   Terminal, 
//   Cpu, 
//   Server,
//   Zap,
//   Clock,
//   Globe,
//   RefreshCw,
//   Activity,
//   Layers,
//   PlusCircle,

// } from "lucide-react";
// import dayjs from "dayjs";
// import { useDispatch } from "react-redux";
// import { setPaths } from "../../redux/store/slices/breadcrumbSlice";
// import { useNavigate } from "react-router-dom";


// const MiniStat = ({ icon, label, value } :any) => (
//   <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
//     <div className="text-indigo-500 shrink-0">{icon}</div>
//     <div className="min-w-0">
//       <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
//       <p className="text-sm font-black text-slate-900 truncate tracking-tight">{value}</p>
//     </div>
//   </div>
// );

// const Metric = ({ label, value }:any) => (
//   <div className="flex items-center gap-2">
//      <span className="text-[10px] font-mono text-slate-500">{label}:</span>
//      <span className="text-[10px] font-mono text-indigo-400 font-bold">{value}</span>
//   </div>
// );




// export interface BotConfig {
//   bot_id: number;
//   bot_name: string;
//   platform: string;
//   target_url: string;
//   search_mode: String;
//   search_keyword: string;
//   current_status: "RUNNING" | "IDLE"; // กำหนดค่าที่เป็นไปได้
//   work_time: string;
//   expiry_date: Date;
//   postsLimits: number | 0;
// }

// interface BotLog {
//   time: string;
//   text: string;
//   status: "running" | "success" | "idle" | "error"; // กำหนดค่าที่ยอมรับได้
// }

// function BotControlPage() {
//   const dispatch = useDispatch();
//   const navigation = useNavigate();
//   const { progressData } = useSignalR("https://localhost:7097/bothub");
//   const [bots, setBots] = useState<BotConfig[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [botLogs, setBotLogs] = useState<Record<string, BotLog[]>>({});
//   const [selectedBotId, setSelectedBotId] = useState(1);
//   const consoleEndRef = useRef<HTMLDivElement | null>(null);
//   const logEndRef = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     if (progressData?.progress && progressData?.botId) {
//       // แปลง bot_id เป็น string เพื่อใช้เป็น Key ของ Object
//       const currentBotId = String(progressData.botId);

//       const newLog: BotLog = {
//         time: dayjs().format("HH:mm:ss"),
//         text: progressData.progress,
//         status: progressData.isRunning ? "running" : "success",
//       };

//       setBotLogs((prev) => {
//         // ดึง log เดิม หรือสร้าง array ว่างถ้ายังไม่มี
//         const prevLogs = prev[currentBotId] || [];

//         // เช็ค Log ซ้ำบรรทัดล่าสุด
//         if (
//           prevLogs.length > 0 &&
//           prevLogs[prevLogs.length - 1].text === newLog.text
//         ) {
//           return prev;
//         }

//         // Return object ใหม่ที่มีการอัปเดตเฉพาะ bot_id นั้นๆ
//         return {
//           ...prev,
//           [currentBotId]: [...prevLogs, newLog].slice(-50),
//         };
//       });
//     }
//   }, [progressData?.progress, progressData?.isRunning, progressData?.botId]);

//   // ส่วนของ Auto-scroll
//   useEffect(() => {
//     logEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [botLogs]);

//   useEffect(() => {
//     dispatch(
//       setPaths([
//         { label: "หน้าหลัก", path: "/bos/dashboard" },
//         { label: "จัดการบอท", path: "/bos/bot-control" },
//       ]),
//     );
//   }, [dispatch]);

//     const [botList] = useState([
//     { 
//       id: 1, 
//       name: 'BOT_PANTIP', 
//       platform: 'PANTIP', 
//       status: 'IDLE', 
//       endDate: '27/02/2026',
//       maxPosts: 8,
//       mode: 'TARGET',
//       targetUrl: 'https://pantip.com/forum/cartoon',
//       keywords: [],
//       logs: ['[--:--:--] System: รอคำสั่งรันบอท (ID: 1)...'],
//       cpu: '0%', mem: '12MB'
//     },
//     { 
//       id: 2, 
//       name: 'BOT_FACEBOOK_1', 
//       platform: 'FACEBOOK', 
//       status: 'IDLE', 
//       endDate: '05/03/2026',
//       maxPosts: 3,
//       mode: 'TARGET',
//       targetUrl: 'https://www.facebook.com/Newsshow32',
//       keywords: [],
//       logs: ['[--:--:--] System: รอคำสั่งรันบอท (ID: 2)...'],
//       cpu: '0%', mem: '14MB'
//     }
//   ]);

//   const selectedBot = useMemo(() => botList.find(b => b.id === selectedBotId), [botList, selectedBotId]);

//   useEffect(() => {
//     consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [selectedBot]);

//   // 1. ฟังก์ชันดึงข้อมูลจาก API
//   const fetchBots = async () => {
//     try {
//       setLoading(true);
//       const response = await axios.get(
//         "https://localhost:7097/api/Bot/get-all-bot",
//       );
//       const data = response.data;
//       setBots(data);
//     } catch (err: any) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchBots();
//     // (Optional) ตั้งเวลา Refresh ข้อมูลทุกๆ 30 วินาที
//     const interval = setInterval(fetchBots, 30000);
//     return () => clearInterval(interval);
//   }, []);

//   const startBot = async (botId: number) => {
//     try {
//       const res = await axios.post(
//         `https://localhost:7097/api/Bot/start/${botId}`,
//       );
//     } catch (err) {
//       alert("สั่งงานบอทล้มเหลว");
//       console.log(err);
//     }
//   };

//   const stopBot = async (botId: number) => {
//     try {
//       const res = await axios.post(
//         `https://localhost:7097/api/Bot/stop/${botId}`,
//       );
//     } catch (err) {
//       alert("หยุดงานบอทล้มเหลว");
//       console.log(err);
//     }
//   };

//   //   const [bots, setBots] = useState([
//   //     {
//   //       bot_id: 76673,
//   //       bot_name: "Bot #1 (Pantip Scan)",
//   //       platform: "Pantip",
//   //       target_url: "https://pantip.com/forum/technology",
//   //       search_keyword: "AI, ChatGPT",
//   //       current_status: "RUNNING",
//   //       schedule_start: "08:00",
//   //       schedule_stop: "22:00",
//   //       stop_before_date: "2024-12-31",
//   //       last_sync: "14:30",
//   //       performance: 92,
//   //     },
//   //     {
//   //       bot_id: 76674,
//   //       bot_name: "Market Monitor",
//   //       platform: "Facebook",
//   //       target_url: "https://facebook.com/marketplace",
//   //       search_keyword: "iPhone 15",
//   //       current_status: "RUNNING",
//   //       schedule_start: "09:00",
//   //       schedule_stop: "18:00",
//   //       stop_before_date: "2024-11-15",
//   //       last_sync: "14:28",
//   //       performance: 85,
//   //     },
//   //     {
//   //       bot_id: 76675,
//   //       bot_name: "Trend Scraper",
//   //       platform: "Twitter/X",
//   //       target_url: "https://x.com/explore",
//   //       search_keyword: "Crypto",
//   //       current_status: "IDLE",
//   //       schedule_start: "00:00",
//   //       schedule_stop: "23:59",
//   //       stop_before_date: "2025-01-01",
//   //       last_sync: "12:00",
//   //       performance: 0,
//   //     },
//   //   ]);

//   // const toggleBot = (id: number) => {
//   //   setBots(
//   //     bots.map((bot) => {
//   //       if (bot.bot_id === id) {
//   //         return {
//   //           ...bot,
//   //           current_status:
//   //             bot.current_status === "RUNNING" ? "IDLE" : "RUNNING",
//   //         };
//   //       }
//   //       return bot;
//   //     }),
//   //   );
//   // };
//   if (loading && bots.length === 0)
//     return <div className="p-10 text-center">กำลังโหลดข้อมูลบอท...</div>;
//   if (bots.length === 0) {
//     return (
//       <div className="flex flex-col items-center justify-center p-12 bg-white rounded-[32px] border-2 border-dashed border-slate-200 shadow-sm transition-all">
//         <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 animate-pulse">
//           <Bot size={40} className="text-slate-300" />
//         </div>

//         <h3 className="text-xl font-bold text-slate-800 mb-2">
//           ไม่พบข้อมูลบอทในระบบ
//         </h3>
//         <p className="text-slate-500 text-center max-w-[280px] mb-8 leading-relaxed">
//           ดูเหมือนว่าคุณยังไม่มีบอทสำหรับเริ่มทำงาน
//           กรุณาเพิ่มบอทใหม่เพื่อเริ่มกำหนดค่า Scheduler ของคุณ
//         </p>

//         <button
//           onClick={() => navigation("/bos/config")} // หรือ path ที่คุณใช้เพิ่มบอท
//           className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all hover:scale-105 active:scale-95"
//         >
//           <PlusCircle size={20} />
//           เพิ่มบอทตัวแรก
//         </button>
//       </div>
//     );
//   }
//   if (error)
//     return (
//       <div className="p-10 text-red-500 text-center">
//         เกิดข้อผิดพลาด: {error}
//       </div>
//     );
//   return (
   
//     <>
//             <main className="flex-1 flex overflow-hidden p-4 lg:p-6 gap-4 lg:gap-6">
          
//           {/* Bot Selection List (Containerized) */}
//           <div className="w-64 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col shrink-0 overflow-hidden">
//              <div className="p-4 border-b border-slate-100 bg-slate-50/50">
//                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 px-1">Active Instances</p>
//                 <div className="relative">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
//                   <input 
//                     type="text" 
//                     placeholder="Search bots..." 
//                     className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
//                   />
//                 </div>
//              </div>
//              <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
//                 {botList.map(bot => (
//                   <button 
//                     key={bot.id}
//                     onClick={() => setSelectedBotId(bot.id)}
//                     className={`w-full text-left p-3 rounded-xl transition-all ${selectedBotId === bot.id ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
//                   >
//                     <div className="flex items-center gap-3">
//                        <Bot size={16} className={selectedBotId === bot.id ? 'text-white' : 'text-indigo-500'} />
//                        <div className="overflow-hidden">
//                           <p className="font-bold text-xs truncate uppercase tracking-tight">{bot.name}</p>
//                           <p className={`text-[9px] font-bold ${selectedBotId === bot.id ? 'text-indigo-200' : 'text-slate-400'}`}>{bot.platform}</p>
//                        </div>
//                     </div>
//                   </button>
//                 ))}
//              </div>
//           </div>

//           {/* Detailed Dashboard (Main Container Box) */}
//           <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            
//             {/* Inner Dashboard Header */}
//             <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/30">
//                 <div className="flex items-center gap-5">
//                     <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-indigo-600 border border-slate-200 shrink-0">
//                        <Bot size={24} />
//                     </div>
//                     <div>
//                        <div className="flex items-center gap-3">
//                           <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">{selectedBot?.name}</h1>
//                           <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[9px] font-black uppercase">
//                              <div className="w-1 h-1 bg-emerald-500 rounded-full"></div>
//                              {selectedBot?.status}
//                           </div>
//                        </div>
//                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">
//                           Network: <span className="text-indigo-500">{selectedBot?.platform} Instance</span>
//                        </p>
//                     </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                     <button className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-white transition-all bg-slate-50 shadow-sm">
//                        <RefreshCw size={18} />
//                     </button>
//                     <button className="group px-6 py-3 bg-[#0F172A] text-white rounded-xl font-black text-xs shadow-lg shadow-slate-200 hover:bg-indigo-600 transition-all flex items-center gap-2">
//                        <Power size={14} fill="currentColor" />
//                        RUN ENGINE
//                     </button>
//                 </div>
//             </div>

//             {/* Scrollable Content Inside the Box */}
//             <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              
//               {/* Stats Grid */}
//               <div className="grid grid-cols-3 gap-4">
//                  <MiniStat icon={<Calendar size={16} />} label="Expiration" value={selectedBot?.endDate} />
//                  <MiniStat icon={<BarChart3 size={16} />} label="Capacity" value={`${selectedBot?.maxPosts} Posts`} />
//                  <MiniStat icon={<Layers size={16} />} label="Mode" value={selectedBot?.mode} />
//               </div>

//               {/* Target Details Box */}
//               <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
//                   <div className="flex items-center gap-4 min-w-0">
//                     <div className="w-10 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-indigo-500 shrink-0 shadow-sm">
//                       <Link2 size={18} />
//                     </div>
//                     <div className="min-w-0">
//                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Target Destination</p>
//                       <p className="font-bold text-slate-700 text-sm truncate">{selectedBot?.targetUrl}</p>
//                     </div>
//                   </div>
//                   <button className="text-xs font-bold text-indigo-600 hover:underline px-3 py-1">EDIT</button>
//               </div>

//               {/* Console Section (Inside the box) */}
//               <div className="flex flex-col flex-1 min-h-[400px]">
//                  <div className="flex items-center gap-3 mb-3">
//                     <Terminal size={14} className="text-slate-400" />
//                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Execution Stream</span>
//                     <div className="h-px bg-slate-100 flex-1 ml-2"></div>
//                  </div>
                 
//                  <div className="flex-1 bg-[#0F172A] rounded-2xl overflow-hidden shadow-inner flex flex-col">
//                     <div className="p-6 flex-1 overflow-y-auto font-mono text-[12px] leading-relaxed custom-scrollbar-dark">
//                        {selectedBot?.logs.map((log, i) => (
//                          <div key={i} className="flex gap-4 mb-2 group">
//                             <span className="text-slate-600 w-6 select-none text-right italic">{i+1}</span>
//                             <span className="text-emerald-500/50 select-none">❯</span>
//                             <span className="text-slate-300 group-hover:text-white transition-colors">{log}</span>
//                          </div>
//                        ))}
//                        <div ref={consoleEndRef} />
//                     </div>
                    
//                     {/* Console Footer */}
//                     <div className="px-6 py-4 bg-slate-900 border-t border-white/5 flex items-center justify-between shrink-0">
//                        <div className="flex gap-6">
//                           <Metric label="CPU" value={selectedBot?.cpu} />
//                           <Metric label="RAM" value={selectedBot?.mem} />
//                        </div>
//                        <div className="flex items-center gap-2">
//                           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
//                           <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest italic">System Healthy</span>
//                        </div>
//                     </div>
//                  </div>
//               </div>
//             </div>

//           </div>
//         </main>
//     </>
//   );
// }

// export default BotControlPage;

import React, { use, useEffect, useRef, useState } from "react";
import { useSignalR } from "../../hook/useSignalR";
import axios from "axios";
import {
  Bot,
  Database,
  Play,
  Pause,
  Tag,
  Calendar,
  Globe,
  MoreHorizontal,
  Timer,
  Target,
  Hash,
  Monitor,
  PlusCircle,
} from "lucide-react";
import dayjs from "dayjs";
import { useDispatch } from "react-redux";
import { setPaths } from "../../redux/store/slices/breadcrumbSlice";
import { useNavigate } from "react-router-dom";

export interface BotConfig {
  bot_id: number;
  bot_name: string;
  platform: string;
  target_url: string;
  search_mode: String;
  search_keyword: string;
  current_status: "RUNNING" | "IDLE"; // กำหนดค่าที่เป็นไปได้
  work_time: string;
  expiry_date: Date;
  postsLimits: number | 0;
}

interface BotLog {
  time: string;
  text: string;
  status: "running" | "success" | "idle" | "error"; // กำหนดค่าที่ยอมรับได้
}
function BotControlPage() {
  const dispatch = useDispatch();
  const navigation = useNavigate();
  const { progressData } = useSignalR("https://localhost:7097/bothub");
  const [bots, setBots] = useState<BotConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [botLogs, setBotLogs] = useState<Record<string, BotLog[]>>({});

  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (progressData?.progress && progressData?.botId) {
      // แปลง bot_id เป็น string เพื่อใช้เป็น Key ของ Object
      const currentBotId = String(progressData.botId);

      const newLog: BotLog = {
        time: dayjs().format("HH:mm:ss"),
        text: progressData.progress,
        status: progressData.isRunning ? "running" : "success",
      };

      setBotLogs((prev) => {
        // ดึง log เดิม หรือสร้าง array ว่างถ้ายังไม่มี
        const prevLogs = prev[currentBotId] || [];

        // เช็ค Log ซ้ำบรรทัดล่าสุด
        if (
          prevLogs.length > 0 &&
          prevLogs[prevLogs.length - 1].text === newLog.text
        ) {
          return prev;
        }

        // Return object ใหม่ที่มีการอัปเดตเฉพาะ bot_id นั้นๆ
        return {
          ...prev,
          [currentBotId]: [...prevLogs, newLog].slice(-50),
        };
      });
    }
  }, [progressData?.progress, progressData?.isRunning, progressData?.botId]);

  // ส่วนของ Auto-scroll
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [botLogs]);

  useEffect(() => {
    dispatch(
      setPaths([
        { label: "หน้าหลัก", path: "/bos/dashboard" },
        { label: "จัดการบอท", path: "/bos/bot-control" },
      ]),
    );
  }, [dispatch]);

  // 1. ฟังก์ชันดึงข้อมูลจาก API
  const fetchBots = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        "https://localhost:7097/api/Bot/get-all-bot",
      );
      const data = response.data;
      setBots(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBots();
    // (Optional) ตั้งเวลา Refresh ข้อมูลทุกๆ 30 วินาที
    const interval = setInterval(fetchBots, 30000);
    return () => clearInterval(interval);
  }, []);

  const startBot = async (botId: number) => {
    try {
      const res = await axios.post(
        `https://localhost:7097/api/Bot/start/${botId}`,
      );
    } catch (err) {
      alert("สั่งงานบอทล้มเหลว");
      console.log(err);
    }
  };

  const stopBot = async (botId: number) => {
    try {
      const res = await axios.post(
        `https://localhost:7097/api/Bot/stop/${botId}`,
      );
    } catch (err) {
      alert("หยุดงานบอทล้มเหลว");
      console.log(err);
    }
  };

  //   const [bots, setBots] = useState([
  //     {
  //       bot_id: 76673,
  //       bot_name: "Bot #1 (Pantip Scan)",
  //       platform: "Pantip",
  //       target_url: "https://pantip.com/forum/technology",
  //       search_keyword: "AI, ChatGPT",
  //       current_status: "RUNNING",
  //       schedule_start: "08:00",
  //       schedule_stop: "22:00",
  //       stop_before_date: "2024-12-31",
  //       last_sync: "14:30",
  //       performance: 92,
  //     },
  //     {
  //       bot_id: 76674,
  //       bot_name: "Market Monitor",
  //       platform: "Facebook",
  //       target_url: "https://facebook.com/marketplace",
  //       search_keyword: "iPhone 15",
  //       current_status: "RUNNING",
  //       schedule_start: "09:00",
  //       schedule_stop: "18:00",
  //       stop_before_date: "2024-11-15",
  //       last_sync: "14:28",
  //       performance: 85,
  //     },
  //     {
  //       bot_id: 76675,
  //       bot_name: "Trend Scraper",
  //       platform: "Twitter/X",
  //       target_url: "https://x.com/explore",
  //       search_keyword: "Crypto",
  //       current_status: "IDLE",
  //       schedule_start: "00:00",
  //       schedule_stop: "23:59",
  //       stop_before_date: "2025-01-01",
  //       last_sync: "12:00",
  //       performance: 0,
  //     },
  //   ]);

  // const toggleBot = (id: number) => {
  //   setBots(
  //     bots.map((bot) => {
  //       if (bot.bot_id === id) {
  //         return {
  //           ...bot,
  //           current_status:
  //             bot.current_status === "RUNNING" ? "IDLE" : "RUNNING",
  //         };
  //       }
  //       return bot;
  //     }),
  //   );
  // };
  if (loading && bots.length === 0)
    return <div className="p-10 text-center">กำลังโหลดข้อมูลบอท...</div>;
  if (bots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-[32px] border-2 border-dashed border-slate-200 shadow-sm transition-all">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 animate-pulse">
          <Bot size={40} className="text-slate-300" />
        </div>

        <h3 className="text-xl font-bold text-slate-800 mb-2">
          ไม่พบข้อมูลบอทในระบบ
        </h3>
        <p className="text-slate-500 text-center max-w-[280px] mb-8 leading-relaxed">
          ดูเหมือนว่าคุณยังไม่มีบอทสำหรับเริ่มทำงาน
          กรุณาเพิ่มบอทใหม่เพื่อเริ่มกำหนดค่า Scheduler ของคุณ
        </p>

        <button
          onClick={() => navigation("/bos/config")} // หรือ path ที่คุณใช้เพิ่มบอท
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all hover:scale-105 active:scale-95"
        >
          <PlusCircle size={20} />
          เพิ่มบอทตัวแรก
        </button>
      </div>
    );
  }
  if (error)
    return (
      <div className="p-10 text-red-500 text-center">
        เกิดข้อผิดพลาด: {error}
      </div>
    );
  return (
    //  <div style={{ padding: "20px" }}>
    //     <h2>Monitor & Control</h2>

    //     <div className="border border-gray-300 p-5 rounded-xl w-[400px] shadow-sm bg-white">
    //       <h3 className="mt-0 mb-4 text-lg font-bold text-gray-800 flex items-center gap-2">
    //         🤖 Bot #1 (Pantip)
    //       </h3>

    //       <div className="flex gap-2">
    //         {/* ปุ่มเริ่มงาน: กดได้เฉพาะตอนบอทไม่รัน */}
    //         <button
    //           onClick={() => startBot(1)}
    //           disabled={progressData?.isRunning}
    //           className={`flex-1 px-4 py-2.5 rounded-md text-white font-medium transition-all duration-300 ${
    //             progressData?.isRunning
    //               ? "bg-gray-400 cursor-not-allowed"
    //               : "bg-blue-600 hover:bg-blue-700 shadow-md active:scale-95"
    //           }`}
    //         >
    //           {progressData?.isRunning ? "⏳ กำลังรัน..." : "🚀 เริ่มรันบอท"}
    //         </button>

    //         {/* ปุ่มหยุดงาน: แสดงเฉพาะตอนบอทกำลังรัน */}
    //         {progressData?.isRunning && (
    //           <button
    //             onClick={() => stopBot(1)} // อย่าลืมสร้างฟังก์ชัน stopBot ในฝั่ง React
    //             className="px-4 py-2.5 rounded-md bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-300 border border-red-200 font-medium active:scale-95"
    //           >
    //             🛑 หยุด
    //           </button>
    //         )}
    //       </div>

    //       {/* กล่องสถานะ: เปลี่ยนสีตาม isRunning, isSuccess */}
    //       <div
    //         className={`mt-5 p-4 rounded-md border-l-[5px] transition-all duration-500 ${
    //           progressData?.isRunning
    //             ? "bg-blue-50 border-blue-500 text-blue-700"
    //             : progressData?.isSuccess
    //               ? "bg-green-50 border-green-500 text-green-700"
    //               : "bg-gray-50 border-gray-400 text-gray-700"
    //         }`}
    //       >
    //         <div className="flex justify-between items-center">
    //           <strong className="text-sm">สถานะการทำงาน:</strong>
    //           <span
    //             className={`px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase shadow-sm ${
    //               progressData?.isRunning
    //                 ? "bg-blue-500 text-white animate-pulse"
    //                 : progressData?.isSuccess
    //                   ? "bg-green-500 text-white"
    //                   : "bg-gray-500 text-white"
    //             }`}
    //           >
    //             {progressData?.isRunning
    //               ? "Running"
    //               : progressData?.isSuccess
    //                 ? "Success"
    //                 : "Idle"}
    //           </span>
    //         </div>

    //         <div className="mt-3 bg-white/50 p-2 rounded border border-black/5">
    //           <p className="m-0 text-sm leading-relaxed">
    //             <span className="mr-1">📡</span>
    //             <strong className="opacity-70">Log:</strong>{" "}
    //             <span className={progressData?.isSuccess ? "font-bold" : ""}>
    //               {progressData?.botId === 1
    //                 ? progressData.progress
    //                 : progressData?.isRunning
    //                   ? "กำลังเชื่อมต่อกับบอท..."
    //                   : progressData?.isSuccess
    //                     ? "งานล่าสุดเสร็จสมบูรณ์แล้ว"
    //                     : "รอคำสั่งรันบอทจากผู้ใช้"}
    //             </span>
    //           </p>
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    <>
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          {/* ตารางบอทแบบ 2 คอลัมน์ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* {JSON.stringify(progressData)} */}
            {bots.map((bot) => (
              <div
                key={bot.bot_id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                {/* หัวข้อบอทและปุ่มควบคุม */}
                <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* ไอคอนหุ่นยนต์: จะมีสี indigo และเงาเมื่อบอทกำลังรัน */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 transition-all duration-500 ${
                        progressData?.isRunning &&
                        String(progressData?.botId) === String(bot.bot_id)
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 animate-pulse"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      🤖
                    </div>

                    <div className="truncate">
                      <h3 className="font-black text-sm text-slate-800 leading-none mb-1 truncate">
                        {bot.bot_name}
                      </h3>
                      {/* แสดง Platform และสถานะภาษาไทยแบบสั้น */}
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                        {bot.platform} • ID: {bot.bot_id} •
                        <span
                          className={
                            progressData?.isRunning &&
                            String(progressData?.botId) === String(bot.bot_id)
                              ? "text-indigo-500"
                              : ""
                          }
                        >
                          {progressData?.isRunning &&
                          String(progressData?.botId) === String(bot.bot_id)
                            ? " RUNNING"
                            : " IDLE"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* ปุ่ม Toggle: เปลี่ยนสลับระหว่าง Play (Start) และ Pause (Stop) */}
                    <button
                      onClick={() => {
                        // เช็คว่าบอทตัวที่รันอยู่คือตัวนี้หรือไม่
                        const isThisBotRunning =
                          progressData?.isRunning &&
                          String(progressData?.botId) === String(bot.bot_id);
                        if (isThisBotRunning) {
                          stopBot(bot.bot_id);
                        } else {
                          startBot(bot.bot_id);
                        }
                      }}
                      className={`p-2 rounded-lg transition-all active:scale-90 ${
                        progressData?.isRunning &&
                        String(progressData?.botId) === String(bot.bot_id)
                          ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                          : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                      }`}
                      title={
                        progressData?.isRunning &&
                        String(progressData?.botId) === String(bot.bot_id)
                          ? "หยุดบอท"
                          : "เริ่มรันบอท"
                      }
                    >
                      {progressData?.isRunning &&
                      String(progressData?.botId) === String(bot.bot_id) ? (
                        <Pause size={16} fill="currentColor" />
                      ) : (
                        <Play size={16} fill="currentColor" />
                      )}
                    </button>

                    {/* ปุ่มตัวเลือกเพิ่มเติม */}
                    <button className="p-2 text-slate-300 hover:text-slate-500 transition-colors">
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>

                {/* รายละเอียดการทำงาน */}
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {" "}
                    {/* ปรับเป็น 3 คอลัมน์สำหรับจอใหญ่ */}
                    {/* 1. ช่วงเวลาทำงาน (มีอยู่แล้ว) */}
                    {/* <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        <Timer size={10} className="text-indigo-500" />{" "}
                        ช่วงเวลาทำงาน
                      </div>
                      <div className="text-xs font-black text-slate-700">
                        {bot.work_time}
                      </div>
                    </div> */}
                    {/* 2. วันที่สิ้นสุด (มีอยู่แล้ว) */}
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        <Calendar size={10} className="text-indigo-500" />{" "}
                        วันที่สิ้นสุด
                      </div>
                      <div className="text-xs font-black text-slate-700">
                        {dayjs(bot.expiry_date).format("DD/MM/YYYY")}
                      </div>
                    </div>
                    {/* 3. เพิ่มใหม่: จำนวนดึงสูงสุด (Limit Post) */}
                    <div className="bg-indigo-50/40 rounded-xl p-3 border border-indigo-100/50 lg:col-span-1 col-span-2 transition-all ">
                      <div className="flex items-center gap-1.5 text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-2">
                        <Database size={10} className="text-indigo-500" />
                        จำนวนโพสต์ที่ดึงสูงสุด
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="w-fit max-w-[45px] bg-transparent border-none p-0 text-sm font-black text-slate-700 focus:ring-0 outline-none placeholder:text-slate-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none">
                          {bot.postsLimits || 0}
                        </span>

                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">
                          โพสต์
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* โหมดการค้นหา (ปรับให้คล้อยตามรูปที่ส่งมา) */}
                  <div className="flex flex-col gap-3">
                    {/* ส่วนบน: แบ่ง 2 คอลัมน์สำหรับ Mode และ Platform */}
                    <div className="grid grid-cols-2 gap-3">
                      {/* 1. Search Mode */}
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${
                            bot.search_mode?.toUpperCase() === "TARGET"
                              ? "bg-indigo-50"
                              : "bg-slate-50"
                          }`}
                        >
                          {bot.search_mode?.toUpperCase() === "TARGET" ? (
                            <Target size={14} className="text-indigo-600" />
                          ) : (
                            <Hash size={14} className="text-slate-400" />
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[9px] text-slate-400 uppercase font-black tracking-tighter">
                            Mode
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase truncate ${
                              bot.search_mode?.toUpperCase() === "TARGET"
                                ? "text-indigo-600"
                                : "text-slate-500"
                            }`}
                          >
                            {bot.search_mode}
                          </span>
                        </div>
                      </div>

                      {/* 2. Platform */}
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-slate-50 rounded-lg shrink-0">
                          <Monitor size={14} className="text-slate-400" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[9px] text-slate-400 uppercase font-black tracking-tighter">
                            Platform
                          </span>
                          <span className="text-slate-600 font-bold text-[10px] truncate leading-tight">
                            {bot.platform}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ส่วนล่าง: รายละเอียดเพิ่มเติม (แสดงตามเงื่อนไข) */}
                    <div className="pt-2 border-t border-slate-50">
                      {/* แสดงเฉพาะโหมด TARGET */}
                      {bot.search_mode?.toUpperCase() === "TARGET" && (
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 bg-indigo-50/50 rounded-lg shrink-0">
                            <Globe size={14} className="text-indigo-500" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[9px] text-slate-400 uppercase font-black tracking-tighter">
                              Target URL
                            </span>
                            <a
                              href={bot.target_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-600 truncate text-[10px] font-semibold hover:underline"
                            >
                              {bot.target_url}
                            </a>
                          </div>
                        </div>
                      )}

                      {/* แสดงเฉพาะโหมด KEYWORD */}
                      {bot.search_mode?.toUpperCase() === "KEYWORD" && (
                        <div className="flex items-start gap-2.5">
                          <div className="p-1.5 bg-slate-50 rounded-lg shrink-0">
                            <Tag size={14} className="text-slate-400" />
                          </div>
                          <div className="flex flex-col gap-1.5 min-w-0">
                            <span className="text-[9px] text-slate-400 uppercase font-black tracking-tighter">
                              Keywords
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {bot.search_keyword?.split(",").map((kw, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 bg-white border border-slate-100 text-slate-500 text-[9px] font-bold rounded-md shadow-sm"
                                >
                                  #{kw.trim()}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* --- Section 2: Bot Control --- */}

                  <div className="bg-slate-900 rounded-xl p-3 font-mono text-[9px] h-32 overflow-y-auto border border-slate-800 shadow-inner flex flex-col gap-1">
                    {/* ส่วนที่ 1: ดึง Log เฉพาะของบอทตัวนี้ออกมาแสดง */}
                    {(botLogs[String(bot.bot_id)] || []).map((log, index) => (
                      <div
                        key={`${bot.bot_id}-log-${index}`}
                        className="flex gap-2 animate-in fade-in slide-in-from-left-1"
                      >
                        <span className="text-indigo-500 shrink-0">
                          [{log.time}]
                        </span>
                        <span
                          className={
                            log.status === "running"
                              ? "text-emerald-400"
                              : "text-green-500 font-bold"
                          }
                        >
                          {">>> "} {log.text}
                        </span>
                      </div>
                    ))}

                    {/* ส่วนที่ 2: แสดงสถานะว่าง (เช็คตาม bot.id) */}
                    {(!botLogs[String(bot.bot_id)] ||
                      botLogs[String(bot.bot_id)].length === 0) &&
                      !(
                        progressData?.isRunning &&
                        String(progressData?.botId) === String(bot.bot_id)
                      ) && (
                        <div className="flex gap-2 text-slate-500 italic">
                          <span>[--:--:--]</span>
                          <span className="truncate">
                            System: รอคำสั่งรันบอท (ID: {bot.bot_id})...
                          </span>
                        </div>
                      )}

                    {/* ส่วนที่ 3: กระพริบเมื่อกำลังทำงาน (เฉพาะบอทตัวที่ ID ตรงกัน) */}
                    {progressData?.isRunning &&
                      String(progressData?.botId) === String(bot.bot_id) && (
                        <div className="flex gap-2 animate-pulse">
                          <span className="text-indigo-500 shrink-0">
                            [{dayjs().format("HH:mm:ss")}]
                          </span>
                          <span className="text-slate-400">
                            กำลังรอรับข้อมูลถัดไป...
                          </span>
                        </div>
                      )}

                    {/* ตัวช่วยเลื่อน Scroll */}
                    <div ref={logEndRef} />
                  </div>

                  {/* ส่วนล่างของ Card แสดงสถานะสรุป */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex gap-4">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">
                          สถานะ
                        </span>
                        <span
                          className={`text-[10px] font-black leading-none ${progressData?.isRunning && String(progressData?.botId) === String(bot.bot_id) ? "text-emerald-500" : "text-slate-400"}`}
                        >
                          {progressData?.isRunning &&
                          String(progressData?.botId) === String(bot.bot_id)
                            ? "กำลังรัน"
                            : "หยุดพัก"}
                        </span>
                      </div>
                    </div>
                    {/* <div className="text-right">
                      <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest block">
                        อัปเดตล่าสุด
                      </span>
                      <span className="text-[10px] font-black text-slate-500 leading-none">
                        {bot.last_sync} น.
                      </span>
                    </div> */}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

export default BotControlPage;

