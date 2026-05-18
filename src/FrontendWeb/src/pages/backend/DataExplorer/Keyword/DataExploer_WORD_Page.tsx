import React, { useEffect, useMemo, useState } from "react";
import {
  Database,
  Search,
  Link2,
  ChevronDown,
  ChevronRight,
  Bot,
  X,
  LogOut,
  TrendingUp,
  MessageSquare,
  Share2,
  ThumbsUp,
  ArrowLeft,
  Calendar,
  Filter,
  ExternalLink,
  Download,
  ArrowUpDown,
} from "lucide-react";
import { ConfigProvider, DatePicker, Input } from "antd";
import {
  CalendarOutlined,
  SearchOutlined,
  CloseCircleFilled,
} from "@ant-design/icons";
import dayjs from "dayjs";
import buddhistEra from "dayjs/plugin/buddhistEra"; // เพิ่มอันนี้
import "dayjs/locale/th";
import axios from "axios";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { setPaths  } from '../../../../redux/store/slices/breadcrumbSlice';


dayjs.extend(buddhistEra); // เปิดใช้งาน plugin
dayjs.locale("th");

interface postDataModel {
  id: string;
  name: string;
  count: number;
  lastUpdate: string;
  updateDate: string;
  color: string;
}

export const colorMap: Record<string, string> = {
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  violet: "bg-violet-500",
  cyan: "bg-cyan-500",
  fuchsia: "bg-fuchsia-500",
};

function DataExploer_WORD_Page() {
  const dispatch = useDispatch();
  const [topics, setTopics] = useState<postDataModel[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(dayjs().format("YYYY-MM-DD"));

   const navigate = useNavigate();

  // Mock Data สำหรับกลุ่ม Topic หลัก
//   const topics = [
//     {
//       id: 1,
//       name: "การเลือกตั้ง 69",
//       count: 1250,
//       lastUpdate: "5 นาทีที่แล้ว",
      
//     },
//     {
//       id: 2,
//       name: "พรรคภูมิใจไทย",
//       count: 850,
//       lastUpdate: "12 นาทีที่แล้ว",
    
//     },
//     {
//       id: 3,
//       name: "กกต. รับรองผล",
//       count: 420,
//       lastUpdate: "1 ชม. ที่แล้ว",
    
//     },
//     {
//       id: 4,
//       name: "นโยบายค่าแรง",
//       count: 120,
//       lastUpdate: "3 ชม. ที่แล้ว",
//       color: "bg-amber-500",
//     },
//   ];

 useEffect(() => {

    fetchPosts();

 }, []);

   useEffect(() => {
       dispatch(
         setPaths ([
           { label: "หน้าหลัก", path: "/bos/dashboard" },
           { label: "ดึงข้อมูลตามคำค้นหา", path: "/bos/data-explorer/by-word" },
         ])
       );
     }, [dispatch]);

  const fetchPosts = async () => {
    const response = await axios.get(
      "https://localhost:7097/api/Bot/get-social-post-word",
    );
    setTopics(response.data);
  };

  // 2. สร้าง Filter Logic
  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {

      const matchesSearch = topic.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesDate = selectedDate
        ? topic.updateDate.includes(selectedDate)
        : true;

      return matchesSearch && matchesDate;
    });
  }, [topics,searchTerm, selectedDate]);

  // Mock Data สำหรับตารางในหน้ารายละเอียด (อ้างอิงจาก image_ce2653.png)
  //   const postData = [
  //     {
  //       id: 1,
  //       content:
  //         "สภาฯ คึกคัก รายงานตัวเป็น สส.วันแรก เด็กภูมิใจไทย สุชาดา ชาง แทนทรัพย์ สส.ชัยภูมิ มารายงานตัวคนแรก พร้อมผลักดันปัญหาโครงสร้างพื้นฐานราคาสินค้า...",
  //       likes: 962,
  //       shares: 15,
  //       comments: 90,
  //       author: "Thairath ไทยรัฐออนไลน์",
  //       date: "2569-02-26",
  //       time: "11:03",
  //     },
  //     {
  //       id: 2,
  //       content:
  //         "UPDATE หมอวาโย นำทีมพรรคประชาชน ฟ้องอาญา 7 กกต. พ่วงผู้บริหารรวม 9 ราย ผิด ม.157 ปมบัตรเลือกตั้งไม่ลับ ศาลนัดฟังคำสั่ง 24 มีค. นี้",
  //       likes: 648,
  //       shares: 16,
  //       comments: 49,
  //       author: "THE STANDARD",
  //       date: "2569-02-26",
  //       time: "11:48",
  //     },
  //     {
  //       id: 3,
  //       content:
  //         "UPDATE หมอวาโย นำทีมพรรคประชาชน ฟ้องอาญา 7 กกต. พ่วงผู้บริหารรวม 9 ราย ผิด ม.157 ปมบัตรเลือกตั้งไม่ลับ ศาลนัดฟังคำสั่ง 24 มีค. นี้",
  //       likes: 519,
  //       shares: 28,
  //       comments: 41,
  //       author: "Thairath ไทยรัฐออนไลน์",
  //       date: "2569-02-26",
  //       time: "11:48",
  //     },
  //   ];

  return (
    <>
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header: Search & Filter Section */}
        <header className="h-auto min-h-[80px] py-4 bg-white border-b border-slate-200 flex flex-col md:flex-row items-center justify-between px-4 md:px-8 shrink-0 gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full flex-1">
            {/* 1. ช่อง Search Word - ปรับให้กว้างเต็มที่ในมือถือ */}
            <div className="relative w-full md:max-w-md">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="ค้นหา..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* 2. DatePicker - ปรับขนาดตามหน้าจอ */}
            <div className="relative group w-full sm:w-auto min-w-[160px]">
              <DatePicker
                placeholder="เลือกวันที่"
                suffixIcon={<CalendarOutlined className="text-indigo-600" />}
                value={selectedDate ? dayjs(selectedDate) : null}
                onChange={(date) => {
                  setSelectedDate(date ? date.format("YYYY-MM-DD") : "");
                }}
                format="DD/MM/YYYY"
                // ใช้ !w-full เพื่อให้ยืดเต็มในมือถือ แต่จำกัดขนาดใน Desktop ผ่าน sm:w-auto
                className="!w-full sm:!w-[200px] !pl-3 !py-2.5 !bg-slate-50 !border !border-slate-200 !rounded-2xl !text-sm !transition-all"
                allowClear
              />
            </div>
          </div>

          {/* 3. ปุ่มเสริม (ถ้ามี) เช่น Profile หรือ Notification */}
          <div className="hidden md:flex items-center gap-2">
            <button className="p-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-600">
              <Filter size={18} />
            </button>
          </div>
        </header>
        {/* Dashboard Body */}
        <section className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* เปลี่ยนมาใช้ filteredTopics ที่เรากรองแล้ว */}
            {filteredTopics.length > 0 ? (
              filteredTopics.map((topic) => (
                
                <div
                  key={topic.id}
                  onClick={() => navigate(`/bos/data-explorer/by-keyword/${encodeURIComponent(topic.name)}`)}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300 transition-all cursor-pointer group"
                >
               
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`w-12 h-12 ${colorMap[topic.color]} rounded-xl flex items-center justify-center text-white shadow-inner`}
                    >
                      <TrendingUp size={24} /> 
                    </div>
              
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-1 group-hover:text-indigo-600 transition-colors">
                    {topic.name}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4">
                    อัปเดตล่าสุด: {topic.lastUpdate}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                        โพสต์ทั้งหมด
                      </p>
                      <p className="text-lg font-bold text-slate-700">
                        {topic.count.toLocaleString()}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      <ChevronRight size={18} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              /* กรณีไม่พบข้อมูล */
              <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                  <Search size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">
                  ไม่พบหัวข้อที่ค้นหา
                </h3>
                <p className="text-slate-400">
                  ลองเปลี่ยนคีย์เวิร์ดหรือรีเซ็ตตัวกรองวันที่
                </p>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedDate("");
                  }}
                  className="mt-4 text-indigo-600 font-bold hover:underline"
                >
                  ล้างการตั้งค่าทั้งหมด
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default DataExploer_WORD_Page;
