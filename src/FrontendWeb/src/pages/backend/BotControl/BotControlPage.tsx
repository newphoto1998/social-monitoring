import React, { use, useEffect, useMemo, useRef, useState } from "react";
import { useSignalR } from "../../../hook/useSignalR";
import axios from "axios";
import {
  Bot,
  Plus,
  LogOut,
  Search,
  LayoutDashboard,
  Settings,
  Database,
  ChevronRight,
  Calendar,
  Hash,
  Link2,
  User,
  Power,
  BarChart3,
  Terminal,
  Cpu,
  Server,
  Zap,
  Clock,
  Globe,
  RefreshCw,
  Activity,
  Layers,
  PlusCircle,
  Square,
  Play,
  Tag,
  XIcon,
} from "lucide-react";
import dayjs from "dayjs";
import { useDispatch } from "react-redux";
import { setPaths } from "../../../redux/store/slices/breadcrumbSlice";
import { useNavigate } from "react-router-dom";

const MiniStat = ({ icon, label, value }: any) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
    <div className="text-indigo-500 shrink-0">{icon}</div>
    <div className="min-w-0">
      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">
        {label}
      </p>
      <p className="text-sm font-black text-slate-900 truncate tracking-tight">
        {value}
      </p>
    </div>
  </div>
);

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
  const [selectedBotId, setSelectedBotId] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBots = bots.filter(
    (bot) =>
      bot.bot_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bot.platform.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  // const consoleEndRef = useRef<HTMLDivElement | null>(null);
  // const logEndRef = useRef<HTMLDivElement | null>(null);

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
    dispatch(
      setPaths([
        { label: "หน้าหลัก", path: "/bos/dashboard" },
        { label: "จัดการบอท (Bot Control)", path: "/bos/bot-control" },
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

  const selectedBot: any = useMemo(
    () => bots.find((b) => b.bot_id === selectedBotId),
    [bots, selectedBotId],
  );
  // useEffect(() => {
  //   consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  // }, [selectedBot]);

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
    <>
      <main className="flex-1 flex overflow-hidden p-4 lg:p-6 gap-4 lg:gap-6">
        {/* Bot Selection List (Containerized) */}
        <div className="w-64 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col shrink-0 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={13}
              />
              <input
                type="text"
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ค้นหา Bot"
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
                >
                  <XIcon size={14} /> {/* อย่าลืม import X จาก lucide-react */}
                </button>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar bg-slate-50/50">
            {filteredBots.length > 0 ? (
              filteredBots.map((bot) => {
                const isRunning =
                  progressData?.isRunning &&
                  String(progressData?.botId) === String(bot.bot_id);
                const isSelected = selectedBotId === bot.bot_id;

                return (
                  <button
                    key={bot.bot_id}
                    onClick={() => setSelectedBotId(bot.bot_id)}
                    className={`w-full group relative p-4 rounded-[22px] transition-all duration-300 border ${
                      isSelected
                        ? "bg-white border-indigo-500 shadow-[0_4px_12px_rgba(79,70,229,0.12)] scale-[1.01] z-10"
                        : "bg-white border-slate-100 hover:border-slate-200 shadow-sm shadow-slate-100/50"
                    }`}
                  >
                    <div className="flex items-center gap-4 relative z-10">
                      {/* Icon Container: ใช้สีม่วงเดียวกับปุ่ม IDLE/RUNNING ด้านขวา */}
                      <div
                        className={`p-3 rounded-2xl transition-all duration-300 shrink-0 ${
                          isSelected
                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                            : "bg-slate-50 border border-slate-100 text-slate-400 group-hover:text-indigo-500 shadow-sm"
                        }`}
                      >
                        <Bot size={20} />
                      </div>

                      <div className="flex flex-col min-w-0 flex-1 text-left">
                        <span
                          className={`text-[14px] font-bold truncate tracking-tight ${
                            isSelected ? "text-indigo-950" : "text-slate-700"
                          }`}
                        >
                          {bot.bot_name}
                        </span>

                        <div className="flex items-center justify-between mt-0.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider ${
                                isSelected
                                  ? "text-indigo-500"
                                  : "text-slate-400"
                              }`}
                            >
                              {bot.platform}
                            </span>

                            {/* เพิ่มสถานะ Running ตัวเล็กๆ ข้าง Platform เพื่อความต่อเนื่องของสายตา */}
                            {isRunning && isSelected && (
                              <span className="text-[9px] font-black text-emerald-500 uppercase animate-pulse">
                                • Running
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* จุดสถานะ Indicator ด้านขวาสุด */}
                      <div className="flex items-center shrink-0">
                        {isRunning ? (
                          <div className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 border border-white"></span>
                          </div>
                        ) : (
                          <div
                            className={`h-1.5 w-1.5 rounded-full transition-all ${
                              isSelected ? "bg-indigo-200" : "bg-slate-200"
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              // Empty State (แบบเดิมของคุณดีอยู่แล้ว)
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-14 h-14 bg-white border border-dashed border-slate-200 rounded-full flex items-center justify-center mb-4">
                  <Search size={22} className="text-slate-300" />
                </div>
                <p className="text-sm font-bold text-slate-500 uppercase">
                  ไม่พบข้อมูลบอท
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  ลองเปลี่ยนคำค้นหาใหม่อีกครั้ง
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/30">
            <div className="flex items-center gap-5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 transition-all duration-500 ${
                  progressData?.isRunning &&
                  String(progressData?.botId) === String(selectedBot?.bot_id)
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 animate-pulse"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                🤖
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                    {selectedBot?.bot_name}
                  </h1>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[9px] font-black uppercase">
                    <div className="w-1 h-1 bg-emerald-500 rounded-full"></div>
                    {progressData?.isRunning &&
                    String(progressData?.botId) === String(selectedBot?.bot_id)
                      ? "Running"
                      : "Idle"}
                  </div>
                </div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">
                  PlatForm:{" "}
                  <span className="text-indigo-500">
                    {selectedBot?.platform}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* 2. ปุ่ม Main Action: Start/Stop Engine */}
              <button
                onClick={() => setBotLogs({})}
                className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-white transition-all bg-slate-50 shadow-sm"
              >
                <RefreshCw size={18} />
              </button>
              <button
                onClick={() => {
                  // เช็คสถานะโดยอ้างอิงจาก bot.bot_id ใน loop (หรือเปลี่ยนเป็น selectedBot ตามบริบทการใช้งาน)
                  const isThisBotRunning =
                    progressData?.isRunning &&
                    String(progressData?.botId) === String(selectedBot?.bot_id);

                  if (isThisBotRunning) {
                    stopBot(selectedBot?.bot_id);
                  } else {
                    startBot(selectedBot?.bot_id);
                  }
                }}
                className={`p-2.5 rounded-xl transition-all active:scale-90 flex items-center justify-center shadow-sm border ${
                  progressData?.isRunning &&
                  String(progressData?.botId) === String(selectedBot?.bot_id)
                    ? "bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100"
                    : "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100"
                }`}
                title={
                  progressData?.isRunning &&
                  String(progressData?.botId) === String(selectedBot?.bot_id)
                    ? "หยุดบอท"
                    : "เริ่มรันบอท"
                }
              >
                {progressData?.isRunning &&
                String(progressData?.botId) === String(selectedBot?.bot_id) ? (
                  // Icon ตอนกำลังรัน: ใช้ Square พร้อม Effect จุดกระพริบ (Ping)
                  <div className="relative flex h-4 w-4 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <Square
                      size={14}
                      fill="currentColor"
                      className="relative"
                    />
                  </div>
                ) : (
                  // Icon ตอนหยุด: ใช้ Play ปกติ
                  <Play
                    size={16}
                    fill="currentColor"
                    className="ml-0.5" // ขยับ Play นิดนึงให้ดู Center ทางสายตา
                  />
                )}
              </button>
            </div>
          </div>

          {/* Scrollable Content Inside the Box */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <MiniStat
                icon={<Calendar size={16} />}
                label="ดึงถึงวันที่"
                value={dayjs(selectedBot.expiry_date).format("DD/MM/YYYY")}
              />
              <MiniStat
                icon={<BarChart3 size={16} />}
                label="จำนวนโพสต์ที่ดึงได้สูงสุด"
                value={`${selectedBot?.postsLimits} โพสต์`}
              />
              <MiniStat
                icon={<Layers size={16} />}
                label="Mode"
                value={selectedBot?.search_mode}
              />
            </div>

            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-4 min-w-0 w-full">
                {/* Icon Section - เปลี่ยนตามโหมด */}
                <div className="w-10 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-indigo-500 shrink-0 shadow-sm">
                  {selectedBot?.search_mode?.toUpperCase() === "KEYWORD" ? (
                    <Tag size={18} />
                  ) : (
                    <Globe size={18} />
                  )}
                </div>

                {/* Content Section */}
                <div className="min-w-0 flex-1">
                  {/* ส่วนโหมด TARGET */}
                  {selectedBot?.search_mode?.toUpperCase() === "TARGET" && (
                    <>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">
                        TARGET URL
                      </p>
                      <a
                        href={selectedBot?.target_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-indigo-600 text-sm truncate block hover:underline"
                      >
                        {selectedBot?.target_url || "ไม่ระบุ URL"}
                      </a>
                    </>
                  )}

                  {/* ส่วนโหมด KEYWORD */}
                  {selectedBot?.search_mode?.toUpperCase() === "KEYWORD" && (
                    <>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                        TARGET KEYWORDS
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedBot?.search_keyword ? (
                          selectedBot.search_keyword
                            .split(",")
                            .map((kw: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 text-[10px] font-bold rounded-md shadow-sm"
                              >
                                #{kw.trim()}
                              </span>
                            ))
                        ) : (
                          <span className="text-slate-400 text-xs italic">
                            ไม่มีคีย์เวิร์ด
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Console Section (Inside the box) */}
            {/* 1. เปลี่ยน min-h เป็น h-xxxx และเติม overflow-hidden */}
            <div className="flex flex-col h-[500px] w-full">
              <div className="flex items-center gap-3 mb-3 shrink-0">
                {" "}
                {/* เติม shrink-0 เพื่อไม่ให้ header โดนบีบ */}
                <Terminal size={14} className="text-slate-400" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Live Execution Stream
                </span>
                <div className="h-px bg-slate-100 flex-1 ml-2"></div>
              </div>

              {/* 2. Container หลักของ Console */}
              <div className="flex-1 bg-[#0F172A] rounded-2xl overflow-hidden shadow-inner flex flex-col border border-slate-800">
                {/* Console Body: ส่วนนี้จะเป็นส่วนเดียวที่เลื่อนขึ้นลงได้ */}
                <div className="p-6 flex-1 overflow-y-auto font-mono text-[12px] leading-relaxed custom-scrollbar-dark scroll-smooth">
                  {/* ส่วนที่ 1: Log จริง */}
                  {(botLogs[String(selectedBot?.bot_id)] || []).map(
                    (log, i) => (
                      <div
                        key={`${selectedBot?.bot_id}-log-${i}`}
                        className="flex gap-4 mb-2 group animate-in fade-in slide-in-from-left-1"
                      >
                        <span className="text-slate-600 w-8 select-none text-right italic shrink-0">
                          {i + 1}
                        </span>
                        <span className="text-indigo-500/70 select-none shrink-0">
                          [{log.time || dayjs().format("HH:mm:ss")}]
                        </span>
                        <span className="text-emerald-500/50 select-none shrink-0">
                          ❯
                        </span>
                        <span
                          className={
                            log.status === "running"
                              ? "text-slate-300"
                              : "text-green-400 font-bold"
                          }
                        >
                          {log.text}
                        </span>
                      </div>
                    ),
                  )}

                  {(!botLogs[String(selectedBot?.bot_id)] ||
                    botLogs[String(selectedBot?.bot_id)].length === 0) &&
                    !(
                      progressData?.isRunning &&
                      String(progressData?.botId) ===
                        String(selectedBot?.bot_id)
                    ) && (
                      <div className="flex items-start gap-4 mb-2 opacity-60 group">
                        {/* เลขบรรทัด 0 */}
                        <span className="text-slate-600 w-8 select-none text-right italic shrink-0">
                          0
                        </span>

                        {/* เนื้อหาข้อความ */}
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-indigo-400 font-bold tracking-tight">
                            <span className="text-[10px] bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20 animate-pulse">
                              READY
                            </span>
                            <span className="text-slate-500 font-normal">
                              [{dayjs().format("HH:mm:ss")}]
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-emerald-500/50">❯</span>
                            <span className="text-slate-400 italic leading-relaxed">
                              ระบบสแตนด์บาย: รอการเชื่อมต่อจากคำสั่งรันบอท
                              (Instance ID: {selectedBot?.bot_id})
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  {/* 
                       {progressData?.isRunning &&
                                            String(progressData?.botId) === String(selectedBot.bot_id) && (
                                              <div className="flex gap-2 animate-pulse">
                                                <span className="text-indigo-500 shrink-0">
                                                  [{dayjs().format("HH:mm:ss")}]
                                                </span>
                                                <span className="text-slate-400">
                                                  กำลังรอรับข้อมูลถัดไป...
                                                </span>
                                              </div>
                                            )} */}

                  {/* <div ref={consoleEndRef} /> */}
                </div>

                {/* Console Footer: ล็อกให้อยู่กับที่ด้านล่าง */}
                <div className="px-6 py-4 bg-slate-900/80 border-t border-white/5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        progressData?.isRunning &&
                        String(progressData?.botId) ===
                          String(selectedBot?.bot_id)
                          ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                          : "bg-slate-500"
                      }`}
                    ></div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest italic">
                      {progressData?.isRunning &&
                      String(progressData?.botId) ===
                        String(selectedBot?.bot_id)
                        ? "Processing..."
                        : "System Idle"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default BotControlPage;
