import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard,
  Bot,
  Database,
  Settings,
  Activity,
  CalendarDays,
  Clock,
  Save,
  Globe,
  Link as LinkIcon,
  Plus,
  X,
  CheckCircle2,
  Hash,
  StopCircle,
  LogOut,
  User,
  Search,
  Target,
  Repeat,
} from "lucide-react";
import Swal from "sweetalert2";
import axios, { AxiosError } from "axios";
import { DatePicker, TimePicker } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { useDispatch } from "react-redux";
import { setPaths  } from '../../redux/store/slices/breadcrumbSlice';

// --- Interfaces ---
interface BotConfig {
  id: string;
  name: string;
  status: "Active" | "Inactive";
  //runTime: string; // เปลี่ยนจาก startDate/endDate เป็นเวลาที่รันประจำวัน
  stopBeforeDate: string;
  platform: string;
  targetUrl: string;
  searchKeyword: string;
  searchMode: "Keyword" | "Target"; // เพิ่มโหมดการค้นหา
  postsLimits?: number; // เพิ่มจำนวนโพสต์สูงสุดที่ต้องการรวบรวม
}

const ConfigPage: React.FC = () => {
     const dispatch = useDispatch();
  
  // --- Bot Config State ---
  // const [bots, setBots] = useState<BotConfig[]>([
  //   {
  //     id: 'bot-001',
  //     name: 'Crawler_Marketing_TH',
  //     status: 'Active',
  //     runTime: '08:00', // รันทุก 8 โมงเช้า
  //     stopBeforeDate: '2024-04-30T00:00',
  //     platform: 'Facebook',
  //     targetUrl: 'https://facebook.com/groups/marketing',
  //     searchKeyword: 'Digital Marketing Thailand',
  //     searchMode: 'Keyword'
  //   }
  // ]);

  const [bots, setBots] = useState<BotConfig[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  // --- New Bot Modal State ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBotData, setNewBotData] = useState({
    name: "",
    platform: "",
    targetUrl: "",
    searchKeyword: "",
    runTime: "09:00",
    stopBeforeDate: dayjs().format("YYYY-MM-DDTHH:mm:ss"),
    searchMode: "Keyword" as "Keyword" | "Target",
    postsLimits: 10,
  });

  useEffect(() => {
    fetchBots();
  }, []);

   useEffect(() => {
      dispatch(
        setPaths ([
          { label: "หน้าหลัก", path: "/bos/dashboard" },
          { label: "ตั้งค่าบอท", path: "/bos/config" },
        ])
      );
    }, [dispatch]);

  const fetchBots = async () => {
    try {
      const response = await axios.get(
        "https://localhost:7097/api/Bot/get-bot-for-setting",
      );
      const data = response.data;
      setBots(data);
      setSelectedBotId(data[0].id);
    } catch (err: any) {
      console.error(err);
    }
  };
  const selectedBot = useMemo(
    () => bots.find((b) => b.id === selectedBotId) || bots[0],
    [selectedBotId, bots],
  );

  // --- Functions ---
  const handleCreateBot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBotData.name.trim()) return;

    const newId = `bot-${String(bots.length + 1).padStart(3, "0")}`;
    const newBot: BotConfig = {
      id: newId,
      name: newBotData.name,
      status: "Inactive",
      // runTime: newBotData.runTime,
      stopBeforeDate: newBotData.stopBeforeDate,
      platform: newBotData.platform,
      targetUrl: newBotData.targetUrl,
      searchKeyword: newBotData.searchKeyword,
      searchMode: newBotData.searchMode,
      postsLimits: newBotData.postsLimits,
    };

    setBots([...bots, newBot]);
    setSelectedBotId(newId);
    setIsModalOpen(false);
    setNewBotData({
      name: "",
      platform: "",
      targetUrl: "",
      searchKeyword: "",
      runTime: "09:00",
      stopBeforeDate: dayjs().format("YYYY-MM-DD THH:mm:ss"),
      searchMode: "Keyword",
      postsLimits: 10,
    });
  };

  const handleUpdateBot = (field: keyof BotConfig, value: any) => {
    // วันที่ให้แปลงเป็น คศ
    // if(field === "stopBeforeDate"){
    //   value = dayjs(value).add(-543, "year").format("YYYY-MM-DD");
    // }
    setBots(
      bots.map((b) => (b.id === selectedBotId ? { ...b, [field]: value } : b)),
    );
  };

  const handleSaveConfig = async (botId: string): Promise<void> => {
    // 1. ตรวจสอบเบื้องต้น (Validation)
    if (bots.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "ไม่พบข้อมูล",
        text: "กรุณาเพิ่มข้อมูลบอทอย่างน้อย 1 รายการ",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    // เริ่มต้นโหลด
    setIsSaving(true);

    try {
      const findBot = bots.find((b) => b.id === botId);
      if (!findBot) {
        throw new Error("ไม่พบบอทที่ต้องการบันทึก");
      }
      const response = await axios.post(
        "https://localhost:7097/api/Bot/save-bot",
        findBot,
      );

      if (response.status === 200) {
        await Swal.fire({
          icon: "success",
          title: "บันทึกสำเร็จ!",
          text: "ข้อมูลบอทของคุณถูกจัดเก็บลงฐานข้อมูลเรียบร้อยแล้ว",
          timer: 2000,
          showConfirmButton: false,
          timerProgressBar: true,
        });
      }
    } catch (err) {
      const error = err as AxiosError;
      console.error("Save Error:", error);

      Swal.fire({
        icon: "error",
        title: "Error!",
        text:
          (error.response?.data as string) || "เกิดข้อผิดพลาดในการเชื่อมต่อ",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-10">
        <div className="max-w-[1400px] mx-auto grid grid-cols-12 gap-8 h-full items-start">
          {/* Bot List Panel */}
          <div className="col-span-12 lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col min-h-[600px]">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                บอทของคุณ
              </span>
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-600 hover:text-white transition-all"
              >
                <Plus size={14} /> เพิ่มบอท
              </button>
            </div>
            <div className="p-3 space-y-2">
              {bots.map((bot) => (
                <button
                  key={bot.id}
                  onClick={() => setSelectedBotId(bot.id)}
                  className={`w-full text-left p-4 rounded-xl transition-all border ${
                    selectedBotId === bot.id
                      ? "bg-[#eef2ff] border-indigo-200"
                      : "border-transparent hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${bot.status === "Active" ? "bg-emerald-500" : "bg-slate-300"}`}
                    />
                    <div>
                      <div
                        className={`text-xs font-black ${selectedBotId === bot.id ? "text-indigo-700" : "text-slate-700"}`}
                      >
                        {bot.name}
                      </div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase">
                        {bot.platform}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Main Form Panel */}

          <div className="col-span-12 lg:col-span-9 bg-white rounded-2xl border border-slate-200 shadow-sm p-10 flex flex-col space-y-10">
            {selectedBot === null || selectedBot === undefined ? (
              <>
                {/* คุณยังไม่สร้างบอท กรุณาสร้างบอทก่อน */}
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                  <div className="flex items-center gap-3 p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 max-w-md w-full">
                    <div className="w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                    <div>
                      <div className="text-sm font-black text-slate-700 uppercase tracking-wider">
                        ไม่พบข้อมูลบอทในระบบ
                      </div>
                      <p className="text-xs text-slate-400 font-bold">
                        กรุณากดปุ่ม "เพิ่มบอทใหม่" จากแถบด้านข้างเพื่อเริ่มต้น
                      </p>
                    </div>
                  </div>

                  {/* ปุ่มสร้างบอทใหม่แบบเร่งด่วน (Optional) */}
                  <button
                    type="submit"
                    onClick={() => setIsModalOpen(true)} // ใส่ฟังก์ชันเพิ่มบอทของคุณที่นี่
                    className="px-6 py-2 bg-indigo-600 text-white text-xs font-black rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 uppercase tracking-widest"
                  >
                    + สร้างบอทตัวแรกของคุณ
                  </button>
                </div>
              </>
            ) : (
              <>
                {" "}
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      ชื่อบอท
                    </label>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                      {selectedBot?.name}
                    </h2>
                  </div>
                  <div className="flex items-center p-1 bg-slate-100 rounded-lg">
                    <button
                      onClick={() => handleUpdateBot("status", "Active")}
                      className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${
                        selectedBot?.status === "Active"
                          ? "bg-[#10b981] text-white shadow-sm"
                          : "text-slate-400"
                      }`}
                    >
                      Active
                    </button>
                    <button
                      onClick={() => handleUpdateBot("status", "Inactive")}
                      className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${
                        selectedBot?.status === "Inactive"
                          ? "bg-white text-slate-500 shadow-sm"
                          : "text-slate-400"
                      }`}
                    >
                      Inactive
                    </button>
                  </div>
                </div>
                {/* Section: Scheduling & Run Time */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-[11px] font-black text-indigo-600 uppercase tracking-widest">
                    <Repeat size={14} /> การกำหนดเวลารันบอท (SCHEDULING)
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* <div className="space-y-3">
                      <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                        <Clock size={14} className="text-indigo-400" />{" "}
                        บอทจะเริ่มรันทุกๆ (เวลาของวัน)
                      </label>
                      <TimePicker
                        value={
                          selectedBot.runTime
                            ? dayjs(selectedBot.runTime, "HH:mm")
                            : null
                        }
                        // บังคับ format 24 ชม.
                        format="HH:mm"
                        use12Hours={false}
                        // ปรับ onChange ให้รองรับ Type ของ antd
                        onChange={(_, timeString) => {
                          const formattedTime = Array.isArray(timeString)
                            ? timeString[0]
                            : timeString;

                          handleUpdateBot("runTime", formattedTime);
                        }}
                        placeholder="เลือกเวลา"
                        // ใช้ Tailwind จัดการความสูงผ่าน className แทน style จะได้ไม่ตีกัน
                        className="!w-full !bg-[#f8fafc] !border !border-slate-200 !rounded-xl !px-5 !py-3.5 !text-sm !font-bold !text-slate-700 !focus:ring-2 !focus:ring-amber-500/20 !outline-none"
                        // เพิ่มเติม: ปรับให้ popup ดูทันสมัยเข้ากับ UI คุณ
                        popupClassName="rounded-xl"
                        inputReadOnly // ป้องกัน user พิมพ์เองแล้ว format เพี้ยน
                      />
                    </div> */}

                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-amber-500 uppercase flex items-center gap-2">
                        <StopCircle size={14} /> หยุดเก็บข้อมูลย้อนหลังถึงวันที่
                        (STOP_BEFORE_DATE)
                      </label>
                      {/* <input
                        type="date"
                        lang="en-US"
                        value={
                          selectedBot?.stopBeforeDate
                            ? selectedBot.stopBeforeDate.split("T")[0]
                            : ""
                        }
                        onChange={(e) => {
                            const rawValue = e.target.value; // ค่าที่ได้มักจะเป็น "2026-02-23" หรือ "1483-xx-xx"
                     
                            if (!rawValue) return;

                            const parts = rawValue.split("-");
                            let year = parseInt(parts[0]);

                            // ตรวจสอบ: ถ้าปีที่ได้มันน้อยผิดปกติ (เช่น 1483) ให้บวกกลับด้วย 543
                            // เพื่อให้มันกลับมาเป็น ค.ศ. (2026) ที่ถูกต้อง
                            if (year < 1900) {
                                year = year + 543;
                            }

                            const correctedValue = `${year}-${parts[1]}-${parts[2]}`;
                            
                            // ส่งค่าที่แก้ไขแล้ว (Format: YYYY-MM-DD) ไปอัปเดต
                            handleUpdateBot("stopBeforeDate", correctedValue);
                        }}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/20 outline-none"
                      /> */}
                      <DatePicker
                        showTime // เปิดให้เลือกเวลาได้
                        format="YYYY-MM-DD HH:mm" // Format ที่จะแสดงในช่อง Input
                        className="!w-full !bg-[#f8fafc] !border !border-slate-200 !rounded-xl !px-5 !py-3.5 !text-sm !font-bold !text-slate-700 !focus:ring-2 !focus:ring-amber-500/20 !outline-none"
                        // แปลงค่าจาก String ใน Database (ISO) ให้เป็น Object ของ dayjs เพื่อแสดงผล
                        value={
                          selectedBot?.stopBeforeDate
                            ? dayjs(selectedBot.stopBeforeDate)
                            : null
                        }
                        onChange={(value) => {
                          if (!value) {
                            handleUpdateBot("stopBeforeDate", null);
                            return;
                          }

                          // 1. ดึงค่าปี ค.ศ.
                          let year = value.year();

                          // 2. ตรวจสอบและแก้ไขปี พ.ศ. ให้เป็น ค.ศ. (ถ้าจำเป็น)
                          if (year < 1900) {
                            year = year + 543;
                          }

                          // 3. กำหนดปีที่ถูกต้องกลับไปที่ Object
                          const correctedValue = value.year(year);

                          // 4. ส่งค่ากลับไปบันทึกในรูปแบบ ISO String (YYYY-MM-DDTHH:mm:ss.sssZ)
                          // หรือ .format("YYYY-MM-DDTHH:mm") ตามที่ API คุณต้องการ
                          handleUpdateBot(
                            "stopBeforeDate",
                            correctedValue.format("YYYY-MM-DDTHH:mm:ss")
                          );
                        }}
                      />
                    </div>
                  </div>
                </div>
                {/* Section: Search Mode & Target Info */}
                <div className="space-y-6 pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-[11px] font-black text-indigo-600 uppercase tracking-widest">
                    <Search size={14} /> โหมดในการค้นหาและเป้าหมาย
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-2 rounded-2xl">
                    <button
                      onClick={() => handleUpdateBot("searchMode", "Keyword")}
                      className={`flex items-center justify-center gap-3 py-4 rounded-xl text-xs font-black uppercase transition-all ${
                        selectedBot?.searchMode === "Keyword"
                          ? "bg-white shadow-sm text-indigo-600 border border-indigo-100"
                          : "text-slate-400 hover:text-slate-600"
                      }`}
                    >
                      <Hash size={16} /> Search by Keyword
                    </button>
                    <button
                      onClick={() => handleUpdateBot("searchMode", "Target")}
                      className={`flex items-center justify-center gap-3 py-4 rounded-xl text-xs font-black uppercase transition-all ${
                        selectedBot?.searchMode === "Target"
                          ? "bg-white shadow-sm text-indigo-600 border border-indigo-100"
                          : "text-slate-400 hover:text-slate-600"
                      }`}
                    >
                      <Target size={16} /> Search by Target URL
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                        <Globe size={14} className="text-indigo-400" />{" "}
                        แพลตฟอร์ม
                      </label>
                      <input
                        type="text"
                        value={selectedBot?.platform}
                        onChange={(e) =>
                          handleUpdateBot("platform", e.target.value)
                        }
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-bold text-slate-700 focus:border-indigo-400 outline-none"
                      />
                    </div>

                    {/* แสดงฟิลด์ตามโหมดที่เลือก */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                      {selectedBot?.searchMode === "Target" ? (
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                          <label className="text-[10px] font-bold text-indigo-500 uppercase flex items-center gap-2">
                            <LinkIcon size={14} /> URL เป้าหมาย (Target URL)
                          </label>
                          <input
                            type="text"
                            placeholder="ระบุลิงก์กลุ่ม หรือหน้าเพจที่ต้องการรัน..."
                            value={selectedBot?.targetUrl}
                            onChange={(e) =>
                              handleUpdateBot("targetUrl", e.target.value)
                            }
                            className="w-full bg-white border-2 border-indigo-100 rounded-xl px-5 py-3.5 text-sm font-bold text-slate-700 focus:border-indigo-400 outline-none"
                          />
                        </div>
                      ) : (
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                          <label className="text-[10px] font-bold text-indigo-500 uppercase flex items-center gap-2">
                            <Hash size={14} /> คีย์เวิร์ดที่ใช้ค้นหา (SEARCH
                            KEYWORD)
                          </label>
                          <input
                            type="text"
                            placeholder="ระบุคำค้นหาที่ต้องการรวบรวมข้อมูล..."
                            value={selectedBot?.searchKeyword}
                            onChange={(e) =>
                              handleUpdateBot("searchKeyword", e.target.value)
                            }
                            className="w-full bg-white border-2 border-indigo-100 rounded-xl px-5 py-3.5 text-sm font-bold text-slate-700 focus:border-indigo-400 outline-none"
                          />
                        </div>
                      )}
                      <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className="text-[10px] font-bold text-indigo-500 uppercase flex items-center gap-2">
                          <Hash size={14} /> จำนวนโพสต์สูงสุดที่ต้องการรวบรวม
                          (LIMIT POSTS)
                        </label>
                        <input
                          type="number"
                          placeholder="จำนวนโพสต์สูงสุดที่ต้องการรวบรวม"
                          value={selectedBot?.postsLimits || 0} 
                          onChange={(e) =>
                            handleUpdateBot("postsLimits", e.target.value)
                          }
                          className="w-full bg-white border-2 border-indigo-100 rounded-xl px-5 py-3.5 text-sm font-bold text-slate-700 focus:border-indigo-400 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="pt-10 flex justify-end">
                  <button
                    onClick={() => handleSaveConfig(selectedBotId)}
                    disabled={isSaving}
                    className={`flex items-center gap-3 px-10 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-xl ${
                      isSaving
                        ? "bg-slate-200 text-slate-500"
                        : "bg-[#4338ca] text-white hover:bg-[#3730a3] hover:shadow-indigo-200 active:scale-[0.98]"
                    }`}
                  >
                    {isSaving ? (
                      <Activity size={18} className="animate-spin" />
                    ) : (
                      <Save size={18} />
                    )}
                    {isSaving ? "กำลังประมวลผล..." : "บันทึกการตั้งค่า"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal for adding bot */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-xl overflow-hidden relative z-10 animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-100">
                  <Plus size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight uppercase">
                    สร้างบอทใหม่
                  </h3>
                  <p className="text-[11px] font-bold text-slate-400 uppercase italic">
                    กำหนดค่าโหมดและเวลาทำงาน
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-2 bg-slate-100 rounded-full"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateBot} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  ชื่อบอทที่ต้องการสร้าง
                </label>
                <input
                  required
                  type="text"
                  placeholder="ตัวอย่าง: Crawler_Product_X"
                  value={newBotData.name}
                  onChange={(e) =>
                    setNewBotData({ ...newBotData, name: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4">
                {/* <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    รันทุกกี่โมง (รูปแบบ 24 ชม.)
                  </label>
                  <TimePicker
                    // ตรวจสอบว่ามีค่าไหม ถ้ามีให้ parse ด้วย dayjs
                    value={
                      newBotData.runTime
                        ? dayjs(newBotData.runTime, "HH:mm")
                        : null
                    }
                    // บังคับ format 24 ชม.
                    format="HH:mm"
                    use12Hours={false}
                    // ปรับ onChange ให้รองรับ Type ของ antd
                    onChange={(_, timeString) => {
                      // ตรวจสอบว่าเป็น string (ไม่ใช่ array) ก่อนเซตลง State
                      const formattedTime = Array.isArray(timeString)
                        ? timeString[0]
                        : timeString;
                      setNewBotData({
                        ...newBotData,
                        runTime: formattedTime,
                      });
                    }}
                    placeholder="เลือกเวลา"
                    // ใช้ Tailwind จัดการความสูงผ่าน className แทน style จะได้ไม่ตีกัน
                    className="!w-full !bg-slate-50 !border !border-slate-200 !rounded-2xl !px-5 !py-3.5 !text-sm !font-bold !text-slate-700 !outline-none"
                    // เพิ่มเติม: ปรับให้ popup ดูทันสมัยเข้ากับ UI คุณ
                    popupClassName="rounded-xl"
                    inputReadOnly // ป้องกัน user พิมพ์เองแล้ว format เพี้ยน
                  />
                </div> */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    โหมดค้นหา
                  </label>
                  <select
                    value={newBotData.searchMode}
                    onChange={(e) =>
                      setNewBotData({
                        ...newBotData,
                        searchMode: e.target.value as any,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-700 outline-none"
                  >
                    <option value="Keyword">Keyword</option>
                    <option value="Target">Target URL</option>
                  </select>
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  className="w-full bg-[#4338ca] text-white font-black text-xs uppercase tracking-widest py-5 rounded-2xl shadow-xl shadow-indigo-100 hover:bg-[#3730a3] transition-all flex items-center justify-center gap-3"
                >
                  <CheckCircle2 size={18} /> ยืนยันและสร้างบอท
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default ConfigPage;
