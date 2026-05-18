import React, { useEffect, useState } from "react";
import {
  Play,
  RefreshCw,
  Terminal,
  Layers,
  Clock,
  Zap,
  Search,
  ChevronRight,
  List,
  Activity,
  Bot,
  Target,
  Cpu,
  ShieldCheck,
  Layout,
} from "lucide-react";
import axios, { AxiosError } from 'axios';
import { useDispatch } from "react-redux";
import { setPaths } from "../../../redux/store/slices/breadcrumbSlice";
import { useSignalR } from "../../../hook/useSignalR";
// --- Interfaces ---

interface SequenceStep {
  id: number;
  name: string;
  mode: string;
  url: string;
}

interface Task {
  id: string;
  name: string;
  startTime: string;
  status: "SCHEDULED" | "IDLE" | "RUNNING";
  sequence: SequenceStep[];
}

interface LogEntry {
  id: number;
  time: string;
  type: "SYSTEM" | "START" | "STEP" | "SUCCESS" | "INFO";
  message: string;
}

const TaskControlPage: React.FC = () => {
  const dispatch = useDispatch();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  //   const [isRunning, setIsRunning] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      time: "22:30:00",
      type: "SYSTEM",
      message: "พร้อมสำหรับการรันภารกิจแบบกำหนดเอง (Manual Task Trigger)",
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    dispatch(
      setPaths([
        { label: "หน้าหลัก", path: "/bos/dashboard" },
        { label: "จัดการภารกิจ (Task Control)", path: "/bos/task-control" },
      ]),
    );
  }, [dispatch]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        "https://localhost:7097/api/Bot/get-all-tasks-schedules",
      );
      const data = response.data;
      setTasks(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  //   const tasks: Task[] = [
  //     {
  //       id: 'T1',
  //       name: 'DAILY_PANTIP_TARGET',
  //       startTime: '09:00',
  //       status: 'SCHEDULED',
  //       sequence: [
  //         { id: 1, name: 'BOT_PANTIP', mode: 'TARGET', url: 'https://pantip.com/forum/cartoon' },
  //         { id: 2, name: 'BOT_FACEBOOK_1', mode: 'AUTO-ENGAGE', url: 'https://facebook.com/group/123' },
  //         { id: 3, name: 'BOT_TWITTER_SCRAPE', mode: 'SCRAPE', url: 'https://x.com/trending' }
  //       ]
  //     },
  //     {
  //       id: 'T2',
  //       name: 'NIGHT_SCRAPE_ALL',
  //       startTime: '21:00',
  //       status: 'IDLE',
  //       sequence: [
  //         { id: 4, name: 'BOT_FACEBOOK_2', mode: 'SCRAPE', url: 'https://facebook.com/groups/...' }
  //       ]
  //     }
  //   ];

  //   const addLog = (message: string, type: LogEntry["type"] = "INFO") => {
  //     const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
  //     setLogs((prev) => [{ id: Date.now(), time, type, message }, ...prev]);
  //   };

  //   const handleRunTask = () => {
  //     if (!selectedTask || isRunning) return;

  //     setIsRunning(true);
  //     setCurrentStepIndex(0);
  //     addLog(`กำลังเริ่มภารกิจ: ${selectedTask.name} (Manual Trigger)`, "START");

  //     let step = 0;
  //     const interval = setInterval(() => {
  //       if (selectedTask && step < selectedTask.sequence.length) {
  //         const currentBot = selectedTask.sequence[step];
  //         addLog(
  //           `[ขั้นตอนที่ ${step + 1}] บอท ${currentBot.name} กำลังทำงาน...`,
  //           "STEP",
  //         );
  //         setCurrentStepIndex(step);
  //         step++;
  //       } else {
  //         clearInterval(interval);
  //         if (selectedTask) {
  //           addLog(`ภารกิจ ${selectedTask.name} เสร็จสิ้นสมบูรณ์`, "SUCCESS");
  //         }
  //         setIsRunning(false);
  //         setCurrentStepIndex(-1);
  //       }
  //     }, 2500);
  //   };
  const { progressData } = useSignalR("https://localhost:7097/bothub");

  // ฟังก์ชันเพิ่ม Log กลาง (Main Console)
  const addLog = (message: string, type: LogEntry["type"] = "INFO") => {
    const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
    const newLog: LogEntry = { id: Date.now(), time, type, message };
    setLogs((prev) => [newLog, ...prev]);
  };

  // ดักจับสัญญาณจาก SignalR เพื่ออัปเดต UI
 useEffect(() => {
  if (progressData && selectedTask) {
    // หาลำดับของบอทที่ส่งสัญญาณมา
    const stepIdx = selectedTask.sequence.findIndex(
      (s) => String(s.id) === String(progressData.botId)
    );

    if (stepIdx !== -1) {
      setCurrentStepIndex(stepIdx);
      
      // เพิ่ม Log ลง Console ตาม Progress ที่ได้จาก SignalR
      const logType = progressData.isSuccess ? "SUCCESS" : "STEP";
      addLog(`[Bot: ${progressData.botId}] ${progressData.progress}`, logType);

      // เช็คว่าเป็นบอทตัวสุดท้ายของ Sequence หรือยัง และรันเสร็จหรือยัง
      const isLastBot = stepIdx === selectedTask.sequence.length - 1;
      if (isLastBot && !progressData.isRunning && progressData.isSuccess) {
        addLog(`🏁 ภารกิจทั้งหมดใน Pipeline "${selectedTask.name}" เสร็จสิ้นสมบูรณ์`, "SUCCESS");
      }
    }
  }
}, [progressData, selectedTask]);
  // ฟังก์ชันรันภารกิจ (เรียก C# API)
  const handleRunTask = async () => {
    if (!selectedTask || progressData?.isRunning) return;

    // setIsRunning(true);
    setCurrentStepIndex(0);
    setLogs([]); // Clear logs ก่อนเริ่มใหม่
    addLog(
      `กำลังเริ่มภารกิจ Pipeline: ${selectedTask.name} (Triggered)`,
      "START",
    );

    try {
    // ใช้ axios.post แทน fetch
    const response = await axios.post(
      `https://localhost:7097/api/Bot/run-scheduler-sequence/${selectedTask.id}`
    );

    // Axios จะ throw error อัตโนมัติถ้า status ไม่อยู่ในกลุ่ม 2xx 
    // ดังนั้นถ้าลงมาถึงบรรทัดนี้ แปลว่าสำเร็จ (Success)
    addLog(`ภารกิจ "${selectedTask.name}" เสร็จสิ้นสมบูรณ์`, "SUCCESS");

  } catch (err) {
    // การจัดการ Error แบบ TypeScript สำหรับ Axios
    const error = err as AxiosError<{ message?: string }>;
    
    const errorMessage = error.response?.data?.message || error.message || "Unknown Error";
    
    addLog(`Pipeline Interrupted: ${errorMessage}`);
    console.error("Axios Error:", error);

  } finally {
    // setIsRunning(false);
    // ไม่ต้อง reset index เพื่อให้ UI ค้างสถานะตัวสุดท้ายไว้
  }
  };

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
        <section className="flex-1 overflow-hidden p-4 lg:p-6 bg-slate-50">
      <div className="mx-auto animate-in fade-in duration-500 h-full">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-full">
          {/* 1. SIDEBAR: TASK LIST (ด้านซ้าย) */}
          <div className="xl:col-span-4 h-[calc(100vh-100px)]">
            <div className="bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
              <div className="p-5 border-b border-slate-100 bg-white sticky top-0 z-10 shrink-0">
                <h3 className="font-black text-slate-800 text-sm mb-4 uppercase tracking-tight">
                  คลังภารกิจ (Manual Tasks)
                </h3>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="ค้นหาภารกิจ..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="p-3 space-y-2 overflow-y-auto custom-scrollbar flex-1">
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => {
                      if (!progressData?.isRunning) setSelectedTask(task);
                    }}
                    className={`w-full p-4 rounded-2xl border transition-all text-left flex items-center gap-3 group ${
                      selectedTask?.id === task.id
                        ? "border-indigo-500 bg-indigo-50/30 shadow-sm"
                        : progressData?.isRunning
                          ? "opacity-40 cursor-not-allowed border-transparent"
                          : "border-transparent hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`p-2.5 rounded-xl transition-all ${selectedTask?.id === task.id ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"}`}
                    >
                      <Clock size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-[12px] text-slate-700 truncate uppercase tracking-tight">
                        {task.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        Starts at {task.startTime}
                      </div>
                    </div>
                    {selectedTask?.id === task.id && (
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. MAIN: ด้านขวา (ปรับให้ความสูงรวมเท่ากับด้านซ้าย) */}
          <div className="xl:col-span-8 flex flex-col h-[calc(100vh-100px)] gap-4">
            {/* --- HEADER CARD --- */}
            <div className="bg-white rounded-[24px] border border-slate-200 shadow-sm p-6 shrink-0">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-500 ${progressData?.isRunning ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-slate-50 border-slate-100 text-slate-400"}`}
                  >
                    <Bot
                      size={28}
                      className={
                        progressData?.isRunning ? "animate-bounce" : ""
                      }
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">
                        {selectedTask ? selectedTask.name : "Pipeline Standby"}
                      </h1>
                      <div
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border transition-all ${progressData?.isRunning ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${progressData?.isRunning ? "bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" : "bg-slate-400"}`}
                        />
                        {progressData?.isRunning ? "Running" : "Idle"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button className="p-3 text-slate-400 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-indigo-600 transition-all shadow-sm active:scale-90">
                    <RefreshCw size={20} />
                  </button>
                  <button
                    onClick={handleRunTask}
                    disabled={!selectedTask || progressData?.isRunning}
                    className={`flex items-center gap-3 px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                      progressData?.isRunning
                        ? "bg-emerald-500 text-white shadow-xl shadow-emerald-100 scale-[0.98]"
                        : !selectedTask
                          ? "bg-slate-100 text-slate-300 cursor-not-allowed border border-slate-200"
                          : "bg-[#0f172a] text-white shadow-xl shadow-slate-200 hover:bg-slate-800 active:scale-95"
                    }`}
                  >
                    <Play size={16} fill="currentColor" />
                    {progressData?.isRunning
                      ? "กําลังทำงาน..."
                      : "เริ่มการทํางาน"}
                  </button>
                </div>
              </div>
            </div>

            {/* --- SEQUENCE STEPS (กินพื้นที่ flex-1) --- */}
            <div className="bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-2">
                  <Layers size={18} className="text-indigo-600" />
                  <h3 className="font-black text-slate-800 text-sm uppercase tracking-tight">
                    ลำดับขั้นตอน (Sequence Steps)
                  </h3>
                </div>
                {progressData?.isRunning && (
                  <span className="text-[10px] font-black text-indigo-600 px-3 py-1.5 bg-indigo-50 rounded-xl animate-pulse uppercase tracking-wider">
                    Step {currentStepIndex + 1} /{" "}
                    {selectedTask?.sequence.length}
                  </span>
                )}
              </div>

              <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar bg-slate-50/20 flex-1">
                {selectedTask ? (
                  selectedTask.sequence.map((step, idx) => {
                   // 1. เช็คว่าบอทตัวนี้ตรงกับที่ SignalR ส่งมาไหม (ใช้ ID จริงๆ ของบอท)
                    const isTargetBot = String(progressData?.botId) === String(step.id);

                    // 2. ปรับการเช็ค Active: ต้องเป็นตัวที่ Match และ SignalR บอกว่า Run อยู่
                    const isStepActive = isTargetBot && progressData?.isRunning;

                    // 3. ปรับการเช็ค Completed: 
                    // แนะนำให้ Backend ส่ง "Index ปัจจุบัน" หรือ "List ของ BotId ที่ทำเสร็จแล้ว" มาจะชัวร์ที่สุด
                    // แต่ถ้าจะใช้ idx เดิม ต้องมั่นใจว่าตอนเริ่มกด Run คุณสั่ง setCurrentStepIndex(-1) หรือ 0
                    const isStepCompleted = 
                      (currentStepIndex > idx) || 
                      (isTargetBot && !progressData?.isRunning && progressData?.isSuccess);
                    return (
                      <div
                        key={idx}
                        className={`bg-white p-4 rounded-[20px] border transition-all duration-300 flex items-center gap-4 ${isStepActive ? "border-indigo-500 shadow-lg scale-[1.01]" : isStepCompleted ? "border-emerald-100 bg-emerald-50/10" : "border-slate-100 shadow-sm"}`}
                      >
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${isStepActive ? "bg-indigo-600 text-white shadow-lg" : isStepCompleted ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}
                        >
                          {isStepCompleted ? (
                            <ShieldCheck size={22} />
                          ) : (
                            <Bot size={22} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`text-[9px] font-black ${isStepActive ? "text-indigo-600" : "text-slate-400"}`}
                            >
                              STEP {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={`font-black text-[13px] truncate uppercase ${isStepActive ? "text-slate-900" : "text-slate-700"}`}
                            >
                              {step.name}
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[8px] font-black uppercase tracking-tighter">
                              {step.mode}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 truncate">
                            <Target size={10} /> {step.url}
                          </div>
                        </div>
                        {isStepActive && (
                          <div className="w-5 h-5 border-[3px] border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-20">
                    <Layers size={48} className="mb-4 text-slate-400" />
                    <p className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">
                      Standby for Initialization
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* --- CONSOLE STREAM (กินพื้นที่ flex-1 เท่ากันหรือตามสัดส่วน) --- */}
            <div className="bg-[#0f172a] rounded-[24px] shadow-xl overflow-hidden border border-slate-800 flex flex-col flex-1 min-h-0">
              <div className="px-6 py-4 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center shrink-0">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Terminal size={14} className="text-indigo-500" /> Live
                  Execution Stream
                </span>
                <button
                  onClick={() => setLogs([])}
                  className="text-[9px] font-black text-slate-500 hover:text-white transition-colors uppercase"
                >
                  Clear Log
                </button>
              </div>
              <div className="flex-1 p-6 font-mono text-[11px] overflow-y-auto custom-scrollbar-dark space-y-2.5">
                {logs.length > 0 ? (
                  logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex gap-4 animate-in fade-in slide-in-from-left-2"
                    >
                      <span className="text-slate-600 shrink-0 select-none">
                        {log.time}
                      </span>
                      <span
                        className={`font-black shrink-0 ${log.type === "SUCCESS" ? "text-emerald-400" : log.type === "START" ? "text-indigo-400" : "text-blue-400"}`}
                      >
                        [{log.type}]
                      </span>
                      <span className="text-slate-300 leading-relaxed">
                        {log.message}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-700 space-y-2">
                    <Terminal size={24} className="opacity-20" />
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-20">
                      Terminal Ready
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  
  );
};

export default TaskControlPage;
