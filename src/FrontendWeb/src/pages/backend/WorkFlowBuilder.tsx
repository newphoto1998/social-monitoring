import React, { useEffect, useMemo, useState } from "react";
import {
  Bot,
  X,
  GripVertical,
  Calendar as CalendarIcon,
  Clock,
  ArrowRight,
  Plus,
  Cpu,
  Search,
  Layers,
  CheckCircle2,
  Timer,
  Hash,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { DatePicker, TimePicker } from "antd";
import dayjs from "dayjs";
interface BotType {
  id: string;
  name: string;
  type: string;
  desc: string;
}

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
import { setPaths } from "../../redux/store/slices/breadcrumbSlice";
import axios from "axios";
import Swal from "sweetalert2";

function WorkFlowBuilder() {
  // --- Workflow Builder State ---
  const [newTaskName, setNewTaskName] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [execTime, setExecTime] = useState<string>("09:00");

  const [selectedBotIds, setSelectedBotIds] = useState<string[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [bots, setBots] = useState<BotConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(
      setPaths([
        { label: "หน้าหลัก", path: "/bos/dashboard" },
        { label: "ตารางการทำงาน", path: "/bos/task-schedule" },
        {
          label: "สร้างตารางการทำงาน",
          path: `/bos/task-schedule/add-task`,
        },
      ]),
    );
  }, [dispatch]);

  useEffect(() => {
    fetchBots();
  }, []);

  // const availableBots: BotType[] = [
  //   {
  //     id: "b1",
  //     name: "Facebook Scraper Bot",
  //     type: "Crawler",
  //     desc: "ดึงข้อมูลจากหน้าโปรไฟล์และเพจ",
  //   },
  //   {
  //     id: "b2",
  //     name: "Keyword Analysis Bot",
  //     type: "NLP",
  //     desc: "วิเคราะห์คีย์เวิร์ดที่สำคัญจากข้อความ",
  //   },
  //   {
  //     id: "b3",
  //     name: "Auto Report Gen",
  //     type: "Export",
  //     desc: "สร้างรายงานสรุปผลในรูปแบบ PDF/Excel",
  //   },
  //   {
  //     id: "b4",
  //     name: "Twitter API Crawler",
  //     type: "Crawler",
  //     desc: "ดึงทวีตผ่าน Official API",
  //   },
  //   {
  //     id: "b5",
  //     name: "AI Summary Bot",
  //     type: "AI",
  //     desc: "สรุปเนื้อหาจำนวนมากด้วย GPT-4",
  //   },
  //   {
  //     id: "b6",
  //     name: "Image Downloader",
  //     type: "Media",
  //     desc: "ดาวน์โหลดรูปภาพจากโพสต์อัตโนมัติ",
  //   },
  //   {
  //     id: "b7",
  //     name: "Sentiment Analysis",
  //     type: "AI",
  //     desc: "วิเคราะห์อารมณ์ของความเห็น",
  //   },
  //   {
  //     id: "b8",
  //     name: "CSV Exporter",
  //     type: "Export",
  //     desc: "ส่งออกข้อมูลดิบเป็นไฟล์ CSV",
  //   },
  // ];

  const fetchBots = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        "https://localhost:7097/api/Bot/get-all-bot",
      );
      const data = response.data;
      setBots(data);
      console.log(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredBots = useMemo(() => {
    return bots.filter((bot) => {
      const matchesSearch = bot.bot_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const notSelected = !selectedBotIds.includes(bot.bot_id.toString());
      return matchesSearch && notSelected;
    });
  }, [bots, searchTerm, selectedBotIds]);

  const addBotToSequence = (botId: string): void => {
    setSelectedBotIds((prev) => [...prev, botId]);
  };

  const removeBotFromSequence = (index: number): void => {
    setSelectedBotIds((prev) => prev.filter((_, i) => i !== index));
  };

  const onDragStart = (index: number): void => setDraggedIndex(index);

  const onDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ): void => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    const items = [...selectedBotIds];
    const item = items[draggedIndex];
    items.splice(draggedIndex, 1);
    items.splice(index, 0, item);
    setDraggedIndex(index);
    setSelectedBotIds(items);
  };

  const handleSubmit = async () => {
    // 1. แสดงหน้าต่างยืนยันก่อนบันทึก
    const result = await Swal.fire({
      title: "ยืนยันการบันทึกภารกิจ?",
      text: `คุณกำลังจะสร้างภารกิจ "${newTaskName}" พร้อมกับบอทจำนวน ${selectedBotIds.length} ตัว`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#4F46E5", // สี Indigo-600 ตาม Theme ของคุณ
      cancelButtonColor: "#64748b", // สี Slate-500
      confirmButtonText: "ใช่, บันทึกเลย",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true, // สลับตำแหน่งปุ่มให้ "ยืนยัน" อยู่ขวา
    });

    // ถ้าผู้ใช้กด "ยกเลิก" หรือปิดหน้าต่าง ให้หยุดทำงานทันที
    if (!result.isConfirmed) return;

    // 2. เตรียม Payload ข้อมูล (ทำต่อเมื่อกดยืนยันแล้ว)
    const payload = {
      missionName: newTaskName,
      startDate: startDate,
      endDate: endDate,
      execTime: execTime,
      botSequence: selectedBotIds.map((id) => parseInt(id)),
    };

    // แสดง Loading ระหว่างรอ API (เผื่อเน็ตช้า)
    Swal.fire({
      title: "กำลังบันทึก...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const response = await axios.post(
        "https://localhost:7097/api/Bot/save-task-schduler",
        payload,
        {
          headers: { "Content-Type": "application/json" },
        },
      );

      if (response.status === 200 || response.status === 201) {
        resetForm();

        Swal.fire({
          icon: "success",
          title: "บันทึกสำเร็จ",
          text: "ภารกิจของคุณถูกสร้างและเข้าสู่ระบบคิวแล้ว",
          confirmButtonColor: "#4F46E5",
        });

        // เลือกใส่เพิ่ม: รีเซ็ตค่าหลังจากบันทึกสำเร็จ
        // setNewTaskName("");
        // setSelectedBotIds([]);
      }
    } catch (error: any) {
      console.error("Submit Error:", error);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
        text: error.response?.data?.message || "ไม่สามารถติดต่อ Server ได้",
        confirmButtonColor: "#F43F5E", // สี Rose-500
      });
    }
  };
  const resetForm = () => {
    setNewTaskName(""); // ล้างชื่อภารกิจ
    setStartDate(""); // ล้างวันที่เริ่ม (Antd จะแสดง placeholder อัตโนมัติ)
    setEndDate(""); // ล้างวันที่สิ้นสุด
    setExecTime(""); // ล้างเวลาทำงาน
    setSelectedBotIds([]); // ล้างลำดับขั้นตอน (Sequence)
    setSearchTerm(""); // ล้างคำค้นหาใน Library (ถ้ามี)
    fetchBots();
  };
  return (
    <section className="flex-1 overflow-y-auto p-4 lg:p-6 custom-scrollbar ">
      <div className="h-full flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
          {/* LEFT SIDE */}
          <div className="lg:col-span-7 flex flex-col gap-6 overflow-hidden">
            {/* 01: Mission Config */}
            <div className="bg-white p-5 lg:p-6 rounded-[24px] border border-slate-200 shadow-sm shrink-0">
              <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-3">
                <div className="w-7 h-7 bg-[#0F172A] text-white rounded-lg flex items-center justify-center text-[10px] font-bold">
                  01
                </div>
                การตั้งค่าภารกิจ
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* ชื่อภารกิจ */}
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                    ชื่อภารกิจ (Mission Name)
                  </label>
                  <input
                    type="text"
                    placeholder="ระบุชื่อภารกิจ..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 outline-none transition-all font-semibold"
                    value={newTaskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                  />
                </div>

                {/* วันที่เริ่มต้น - Antd DatePicker */}
                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest ml-1">
                    วันที่เริ่มต้น
                  </label>
                  <DatePicker
                    className="!h-[46px] !rounded-xl !bg-slate-50 !border-slate-200 !hover:border-indigo-600 !focus:border-indigo-600 !font-semibold"
                    suffixIcon={
                      <CalendarIcon size={14} className="!text-slate-400" />
                    }
                    placeholder="เลือกวันที่เริ่ม"
                    format="YYYY-MM-DD"
                    value={startDate ? dayjs(startDate) : null}
                    onChange={(date) =>
                      setStartDate(date ? date.format("YYYY-MM-DD") : "")
                    }
                  />
                </div>

                {/* วันที่สิ้นสุด - Antd DatePicker */}
                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[10px] font-bold text-rose-500 uppercase tracking-widest ml-1">
                    วันที่สิ้นสุด
                  </label>
                  <DatePicker
                    className="!h-[46px] !rounded-xl !bg-slate-50 !border-slate-200 !hover:border-indigo-600 !focus:border-indigo-600 !font-semibold"
                    suffixIcon={
                      <CalendarIcon size={14} className="!text-slate-400" />
                    }
                    placeholder="เลือกวันที่จบ"
                    format="YYYY-MM-DD"
                    value={endDate ? dayjs(endDate) : null}
                    disabledDate={(current) =>
                      current && current < dayjs(startDate).endOf("day")
                    }
                    onChange={(date) =>
                      setEndDate(date ? date.format("YYYY-MM-DD") : "")
                    }
                  />
                </div>

                {/* เวลาเริ่มทำงาน - Antd TimePicker */}
                <div className="sm:col-span-2 space-y-1.5 flex flex-col">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                    เวลาเริ่มทำงาน
                  </label>
                  <TimePicker
                    className="!h-[46px] !rounded-xl !bg-slate-50 !border-slate-200 !hover:border-indigo-600 !focus:border-indigo-600 !font-semibold"
                    suffixIcon={<Clock size={14} className="text-slate-400" />}
                    placeholder="เลือกเวลา"
                    format="HH:mm"
                    value={execTime ? dayjs(execTime, "HH:mm") : null}
                    onChange={(time) =>
                      setExecTime(time ? time.format("HH:mm") : "")
                    }
                  />
                </div>
              </div>
            </div>

            {/* 02: Module Library */}
            <div className="bg-white p-5 lg:p-6 rounded-[24px] border border-slate-200 shadow-sm flex-1 flex flex-col min-h-[300px] overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 shrink-0">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-3">
                  <div className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-[10px] font-bold">
                    02
                  </div>
                  คลังโมดูล (Library)
                </h2>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 w-full sm:w-48 focus-within:border-indigo-600 transition-all">
                  <Search size={14} className="text-slate-400" />
                  <input
                    type="text"
                    placeholder="ค้นหาบอท..."
                    className="bg-transparent outline-none w-full text-xs font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                  {filteredBots.map((bot) => (
                    <button
                      key={bot.bot_id}
                      onClick={() => addBotToSequence(bot.bot_id.toString())}
                      className="flex flex-col p-4 bg-white border border-slate-100 rounded-2xl hover:border-indigo-600 hover:bg-indigo-50/30 transition-all group text-left shadow-sm relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-white transition-colors">
                          <Bot size={14} className="text-slate-500" />
                        </div>
                        <Plus
                          size={14}
                          className="text-slate-300 group-hover:text-indigo-600"
                        />
                      </div>
                      <span className="font-bold text-slate-800 text-xs mb-1 truncate w-full">
                        {bot.bot_name}
                      </span>
                      <span className="text-[10px] text-slate-400 line-clamp-1 leading-relaxed">
                        {bot.platform}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="lg:col-span-5 flex flex-col gap-6 overflow-hidden">
            {/* 03: Sequence Builder */}
            <div className="bg-white p-5 lg:p-6 rounded-[24px] border border-slate-200 shadow-sm flex-1 flex flex-col min-h-[300px] overflow-hidden relative">
              <h2 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-3 shrink-0">
                <div className="w-7 h-7 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-[10px] font-bold">
                  03
                </div>
                ลำดับขั้นตอน (Sequence)
              </h2>
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-0 relative">
                {selectedBotIds.length > 1 && (
                  <div className="absolute left-[31px] top-6 bottom-6 w-0.5 bg-gradient-to-b from-indigo-100 via-indigo-200 to-indigo-100 z-0"></div>
                )}

                {selectedBotIds.map((id, index) => {
                  const bot = bots.find((b) => b.bot_id.toString() === id);
                  return (
                    <div
                      key={`${id}-${index}`}
                      draggable
                      onDragStart={() => onDragStart(index)}
                      onDragOver={(e) => onDragOver(e, index)}
                      onDragEnd={() => setDraggedIndex(null)}
                      className="relative z-10 pb-6 last:pb-0"
                    >
                      <div className="flex items-center gap-4 bg-white border border-slate-100 p-3 rounded-[20px] shadow-sm hover:border-indigo-400 hover:shadow-md transition-all group cursor-grab active:cursor-grabbing">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 bg-[#0F172A] text-white text-[11px] font-black rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-slate-900/10 border-2 border-white ring-4 ring-slate-50">
                            {index + 1}
                          </div>
                        </div>
                        <GripVertical
                          className="text-slate-300 shrink-0 group-hover:text-indigo-400"
                          size={16}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-800 text-[11px] lg:text-xs truncate">
                              {bot?.bot_name}
                            </p>
                            <span className="hidden sm:inline-block text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold tracking-tighter shrink-0">
                              {bot?.platform}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => removeBotFromSequence(index)}
                          className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {selectedBotIds.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center py-10 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                      <Layers className="text-slate-300" size={24} />
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center px-4">
                      ลากโมดูลจากคลังมาไว้ที่นี่
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* 04: Summary & Generate */}
            <div className="bg-white p-5 lg:p-6 rounded-[24px] border border-slate-200 shadow-md shrink-0 flex flex-col gap-4">
              <div className="p-5 bg-gradient-to-br from-[#0F172A] to-[#1E293B] rounded-[24px] text-white shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>

                <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-4 relative z-10">
                  <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0">
                    04
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-black text-indigo-300 uppercase tracking-[0.2em]">
                      สรุปข้อมูลภารกิจ
                    </p>
                    <p className="font-bold text-sm truncate">
                      {newTaskName || "รอระบุชื่อ..."}
                    </p>
                  </div>
                  <CheckCircle2
                    size={18}
                    className={`ml-auto ${selectedBotIds.length > 0 ? "text-emerald-400" : "text-white/20"}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-4 pt-1 relative z-10">
                  <div className="space-y-1">
                    <p className="text-[8px] font-bold text-slate-400 uppercase flex items-center gap-2 tracking-widest">
                      <CalendarIcon size={10} /> เริ่มต้น - สิ้นสุด
                    </p>
                    <p className="text-[10px] font-bold leading-tight truncate text-slate-100 italic">
                      {startDate && endDate
                        ? `${startDate} ถึง ${endDate}`
                        : "ยังไม่ระบุ"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[8px] font-bold text-slate-400 uppercase flex items-center gap-2 tracking-widest">
                      <Timer size={10} /> รอบเวลา
                    </p>
                    <p className="text-[10px] font-bold leading-tight text-slate-100">
                      {execTime || "--:--"}
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between bg-white/5 p-2 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2">
                      <Hash size={10} className="text-indigo-400" />
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        ขั้นตอนทั้งหมด
                      </span>
                    </div>
                    <span className="text-xs font-black text-indigo-400">
                      {selectedBotIds.length} โมดูล
                    </span>
                  </div>
                </div>
              </div>

              <button
                disabled={
                  !newTaskName ||
                  selectedBotIds.length === 0 ||
                  !startDate ||
                  !endDate
                }
                onClick={handleSubmit}
                className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold text-xs tracking-widest uppercase hover:bg-indigo-500 active:scale-[0.98] transition-all disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-3 group shadow-lg shadow-indigo-600/30"
              >
                <span>บันทึกและสร้างภารกิจ</span>
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WorkFlowBuilder;
