import React, { useState, useMemo, useEffect } from "react";
import {
  Bot,
  X,
  GripVertical,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Calendar as CalendarIcon,
  Clock,
  ArrowRight,
  Settings,
  Plus,
  Database,
  LogOut,
  Cpu,
  Search,
  Layers,
  CheckCircle2,
  Timer,
  Hash,
  Menu,
  Activity,
  CalendarDays,
  Play,
  Pause,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { setPaths } from "../../redux/store/slices/breadcrumbSlice";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

// --- Interfaces ---

interface ScheduleTask {
  id: string;
  name: string;
  bots: string[];
  time: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  color: string;
}

const TaskScheduler: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // --- Calendar Logic ---
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 2, 1));
  const [schedules, setSchedules] = useState<ScheduleTask[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    dispatch(
      setPaths([
        { label: "หน้าหลัก", path: "/bos/dashboard" },
        {
          label: "ตารางการทำงาน",
          path: `/bos/task-schedule`,
        },
      ]),
    );
  }, [dispatch]);

  useEffect(() => {
    fetchTask();
  }, []);

  const fetchTask = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        "https://localhost:7097/api/Bot/get-all-tasks",
      );
      const data = response.data;
      setSchedules(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const daysInMonth = (year: number, month: number): number =>
    new Date(year, month + 1, 0).getDate();

  const firstDayOfMonth = (year: number, month: number): number =>
    new Date(year, month, 1).getDay();

  const changeMonth = (offset: number): void => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1),
    );
  };

  const monthName: string = currentDate.toLocaleString("th-TH", {
    month: "long",
  });
  const yearNum: number = currentDate.getFullYear() + 543;

  // --- Task/Schedule State ---
  // const [schedules, setSchedules] = useState<ScheduleTask[]>([
  //   {
  //     id: "sch-01",
  //     name: "Alpha Scraper Mission",
  //     bots: ["Facebook Scraper", "AI Analysis"],
  //     time: "08:30",
  //     startDate: "2026-03-03",
  //     endDate: "2026-03-08",
  //     isActive: true,
  //     color: "bg-indigo-600",
  //   },
  //   {
  //     id: "sch-02",
  //     name: "Market Trend Monitor",
  //     bots: ["Twitter API", "Sentiment AI"],
  //     time: "12:00",
  //     startDate: "2026-03-10",
  //     endDate: "2026-03-15",
  //     isActive: false,
  //     color: "bg-emerald-500",
  //   },
  //   {
  //     id: "sch-03",
  //     name: "Daily News Summary",
  //     bots: ["Crawler Bot", "GPT-4 Summary", "Email Bot"],
  //     time: "07:00",
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-31",
  //     isActive: true,
  //     color: "bg-amber-500",
  //   },
  // ]);

  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener("mouseenter", Swal.stopTimer);
      toast.addEventListener("mouseleave", Swal.resumeTimer);
    },
  });

  const toggleStatus = async (id: string): Promise<void> => {
    try {
      const response = await axios.patch(`https://localhost:7097/api/Bot/${id}/toggle`);
      const updatedItem = response.data;

      setSchedules((prev) =>
        prev.map((item) => (item.id === id ? updatedItem : item)),
      );
      Toast.fire({
        icon: "success",
        title: "เปลี่ยนสถานะเรียบร้อยแล้ว",
      });
      fetchTask();
    } catch (error) {
      // กรณี Error
      Toast.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
      });
      console.error(error);
    }
  };

  const deleteSchedule = (id: string): void => {
    setSchedules((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <section className="flex-1 overflow-y-auto p-4 lg:p-20 custom-scrollbar ">
      <div className=" bg-slate-50 ">
        {/* SCHEDULER PAGE */}
        <div className=" animate-in fade-in duration-500">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* 1. Schedule Table */}
            <div className="xl:col-span-12 bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">
                    รายการภารกิจทั้งหมด
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    จัดการและตรวจสอบสถานะบอทที่คุณตั้งเวลาไว้
                  </p>
                </div>
                <button
                  onClick={() => navigate("/bos/task-schedule/add-task")}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                  <Plus size={16} />
                  เพิ่มภารกิจใหม่
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        ภารกิจ
                      </th>
                      <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        บอทที่ใช้
                      </th>
                      <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        ช่วงเวลาทำงาน
                      </th>
                      <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        สถานะ
                      </th>
                      <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">
                        จัดการ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {schedules.map((sch) => (
                      <tr
                        key={sch.id}
                        className="hover:bg-slate-50/80 transition-colors group"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-1.5 h-8 rounded-full ${sch.color}`}
                            ></div>
                            <div>
                              <p className="font-bold text-slate-800 text-sm">
                                {sch.name}
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium">
                                ID: {sch.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-wrap gap-1.5 max-w-[250px]">
                            {sch.bots?.map((bot, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[9px] font-bold border border-indigo-100/50"
                              >
                                {bot}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-5 text-xs text-slate-600 font-medium">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5">
                              <Clock size={12} className="text-slate-400" />
                              <span>{sch.time} น.</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                              <CalendarIcon size={12} />
                              <span>
                                {sch.startDate} - {sch.endDate}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div
                            className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border ${sch.isActive ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-slate-100 border-slate-200 text-slate-400"}`}
                          >
                            <div
                              className={`w-1.5 h-1.5 rounded-full ${sch.isActive ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`}
                            ></div>
                            <span className="text-[10px] font-black uppercase tracking-wider">
                              {sch.isActive ? "Running" : "Paused"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => toggleStatus(sch.id)}
                              className={`p-2 rounded-xl transition-all ${sch.isActive ? "text-amber-500 hover:bg-amber-50" : "text-emerald-500 hover:bg-emerald-50"}`}
                              title={sch.isActive ? "Pause Task" : "Start Task"}
                            >
                              {sch.isActive ? (
                                <Pause size={18} />
                              ) : (
                                <Play size={18} />
                              )}
                            </button>
                            <button
                              onClick={() => deleteSchedule(sch.id)}
                              className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                              title="Delete Task"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. Calendar View */}
            <div className="xl:col-span-12 bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden flex flex-col mt-2">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                    <CalendarIcon size={16} />
                  </div>
                  <h3 className="font-bold text-slate-800">
                    มุมมองปฏิทิน ({monthName} {yearNum})
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-indigo-600"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-indigo-600"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              <div className="p-4 overflow-x-auto">
                <div className="min-w-[800px]">
                  <div className="grid grid-cols-7 mb-2">
                    {["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."].map(
                      (day, i) => (
                        <div
                          key={i}
                          className={`text-center text-[10px] font-bold uppercase py-2 tracking-widest ${i === 0 ? "text-rose-400" : i === 6 ? "text-indigo-400" : "text-slate-400"}`}
                        >
                          {day}
                        </div>
                      ),
                    )}
                  </div>
                  <div className="grid grid-cols-7 border-t border-l border-slate-50 relative">
                    {Array.from({ length: 42 }).map((_, i) => {
                      const dayNum =
                        i -
                        firstDayOfMonth(
                          currentDate.getFullYear(),
                          currentDate.getMonth(),
                        ) +
                        1;
                      const isCurrentMonth =
                        dayNum > 0 &&
                        dayNum <=
                          daysInMonth(
                            currentDate.getFullYear(),
                            currentDate.getMonth(),
                          );
                      const isToday =
                        new Date().getDate() === dayNum &&
                        currentDate.getMonth() === new Date().getMonth() &&
                        currentDate.getFullYear() === new Date().getFullYear();

                      return (
                        <div
                          key={i}
                          className={`h-28 border-r border-b border-slate-50 p-2 ${isCurrentMonth ? "bg-white" : "bg-slate-50/50 opacity-30"}`}
                        >
                          {isCurrentMonth && (
                            <span
                              className={`text-[10px] font-bold ${isToday ? "bg-indigo-600 text-white w-5 h-5 flex items-center justify-center rounded-full" : "text-slate-400"}`}
                            >
                              {dayNum}
                            </span>
                          )}
                        </div>
                      );
                    })}
                    {/* Event Indicators */}
                    {schedules.flatMap((sch) => {
                      const normalizeDate = (dateStr: string) => {
                        const d = new Date(dateStr);
                        if (d.getFullYear() > 2500)
                          d.setFullYear(d.getFullYear() - 543);
                        return d;
                      };

                      const start = normalizeDate(sch.startDate);
                      const end = normalizeDate(sch.endDate);
                      const viewYear = currentDate.getFullYear();
                      const viewMonth = currentDate.getMonth();
                      const monthStart = new Date(viewYear, viewMonth, 1);
                      const monthEnd = new Date(viewYear, viewMonth + 1, 0);

                      if (end < monthStart || start > monthEnd) return [];

                      const displayStart = new Date(
                        Math.max(start.getTime(), monthStart.getTime()),
                      );
                      const displayEnd = new Date(
                        Math.min(end.getTime(), monthEnd.getTime()),
                      );

                      const segments = [];
                      let curr = new Date(displayStart);

                      while (curr <= displayEnd) {
                        const dayOfWeek = curr.getDay();
                        const daysLeftInWeek = 7 - dayOfWeek;
                        const diffToFinish = Math.floor(
                          (displayEnd.getTime() - curr.getTime()) /
                            (1000 * 60 * 60 * 24),
                        );
                        const segmentDays = Math.min(
                          daysLeftInWeek,
                          diffToFinish + 1,
                        );

                        const startOffset =
                          firstDayOfMonth(viewYear, viewMonth) +
                          curr.getDate() -
                          1;
                        const row = Math.floor(startOffset / 7);
                        const col = startOffset % 7;

                        segments.push(
                          <div
                            key={`${sch.id}-${curr.getTime()}`}
                            className={`absolute ${sch.color} h-6 rounded-lg text-[9px] font-bold text-white px-2 flex items-center shadow-sm truncate z-20 hover:scale-[1.02] transition-transform cursor-pointer`}
                            style={{
                              top: `${row * 112 + 40}px`,
                              left: `${(col / 7) * 100}%`,
                              width: `${(segmentDays / 7) * 100}%`,
                              transform: "translateX(2px)",
                              maxWidth: `calc(${(segmentDays / 7) * 100}% - 4px)`,
                            }}
                          >
                            <Clock size={10} className="mr-1 shrink-0" />
                            {(curr.getDate() === displayStart.getDate() ||
                              dayOfWeek === 0) && (
                              <span className="truncate">{sch.name}</span>
                            )}
                          </div>,
                        );
                        curr.setDate(curr.getDate() + segmentDays);
                      }
                      return segments;
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TaskScheduler;
