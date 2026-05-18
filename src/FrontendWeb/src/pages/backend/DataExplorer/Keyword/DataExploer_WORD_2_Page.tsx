import { useParams } from "react-router-dom";
import React, { useState, useMemo, useEffect } from "react";
import {
  MessageCircle,
  ExternalLink,
  ChevronDown,
  Video,
  Search,
  ChevronLeft,
  ChevronRight,
  Globe,
  Lock,
  TrendingUp,
  TrendingDown,
  ArrowUpNarrowWide,
  ArrowDownWideNarrow,
  Clock,
  Filter,
  Timer,
  Hash,
  Image,
  LayoutGrid,
  Key,
} from "lucide-react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setPaths } from "../../../../redux/store/slices/breadcrumbSlice";
import dayjs from "dayjs";

// --- Interfaces ---

interface TopComment {
  seq: number;
  user: string;
  text: string;
  sentiment: "เชิงบวก" | "ทั่วไป" | "เชิงลบ";
  time: string;
}

interface Media {
  type: "video" | "image";
  url: string;
  thumbnail?: string;
}

interface Stats {
  likes: number;
  shares: number;
  views?: number;
  commentsCount: number;
}

interface Post {
  id: string;
  postKey: string;
  source: "FACEBOOK" | "PANTIP" | "TIKTOK" | "YOUTUBE" | string;
  content: string;
  author: string;
  date: string;
  fetchedDate: string;
  likes: number;
  shares: number;
  views?: number;
  commentsCount: number;
  url: string;

  // Stats Delta (%)
  perLike: number;
  perComment: number;
  perShared: number;
  perView: number;

  // Media Section (ปรับปรุงใหม่)
  mediaType: "image" | "video" | string;
  mediaUrls: string[]; // เปลี่ยนจาก Object media เป็น Array ของ string URL

  topComments: TopComment[];
  sentiment: string;
}

type SortField = "likes" | "comments" | "shares" | "views" | "engagement";
type SortOrder = "asc" | "desc";
function DataExploer_WORD_2_Page() {
  const dispatch = useDispatch();
  const { keyword } = useParams<{ keyword: string }>();

  const safeKeyword = keyword ?? "";

  useEffect(() => {
    dispatch(
      setPaths([
        { label: "หน้าหลัก", path: "/bos/dashboard" },
        { label: "ดึงข้อมูลตามคำค้นหา", path: "/bos/data-explorer/by-keyword" },
        {
          label: "รายละเอียดคำค้นหา",
          path: `/bos/data-explorer/by-keyword/${safeKeyword}`,
        },
      ]),
    );
  }, [dispatch]);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterPlatform, setFilterPlatform] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sortBy, setSortBy] = useState<SortField>("engagement");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  // Mock Data
  const [posts, setPosts] = useState<Post[]>([]);
  const FB_TEXT_ONLY_DEFAULT =
    "https://images.unsplash.com/photo-1557683316-973673baf926?w=400&h=400&fit=crop";
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const url = `https://localhost:7097/api/Bot/get-social-post-word/${encodeURIComponent(safeKeyword)}`;
      const response = await axios.get(url);
      const data = response.data;
      setPosts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedPosts = useMemo(() => {
    let result = [...posts];
    if (filterPlatform !== "ALL")
      result = result.filter((p) => p.source === filterPlatform);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q),
      );
    }
    if (startDate)
      result = result.filter(
        (p) =>
          p.fetchedDate >=
          dayjs(startDate).add(543, "year").format("YYYY-MM-DD"),
      );
    if (endDate)
      result = result.filter(
        (p) =>
          p.fetchedDate <=
          dayjs(startDate).add(543, "year").format("YYYY-MM-DD"),
      );

    result.sort((a, b) => {
      let valA: number = 0;
      let valB: number = 0;
      if (sortBy === "engagement") {
        valA =
          (a.likes || 0) +
          (a.shares || 0) +
          (a.commentsCount || 0) +
          (a.views || 0);
        valB =
          (b.likes || 0) +
          (b.shares || 0) +
          (b.commentsCount || 0) +
          (b.views || 0);
      } else if (sortBy === "likes") {
        valA = a.likes;
        valB = b.likes;
      } else if (sortBy === "comments") {
        valA = a.commentsCount;
        valB = b.commentsCount;
      } else if (sortBy === "shares") {
        valA = a.shares;
        valB = b.shares;
      } else if (sortBy === "views") {
        valA = a.views || 0;
        valB = b.views || 0;
      }
      return sortOrder === "desc" ? valB - valA : valA - valB;
    });
    return result;
  }, [
    posts,
    filterPlatform,
    searchQuery,
    startDate,
    endDate,
    sortBy,
    sortOrder,
  ]);

  const totalPages = Math.ceil(filteredAndSortedPosts.length / itemsPerPage);
  const paginatedPosts = filteredAndSortedPosts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "desc" ? "asc" : "desc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  const renderDelta = (delta: number) => {
    if (!delta || delta === 0) return null;

    const isPositive = delta > 0;

    return (
      <div
        className={`flex items-center gap-0.5 text-[9px] font-black leading-none mt-0.5 ${
          isPositive ? "text-emerald-500" : "text-rose-500"
        }`}
      >
        {isPositive ? (
          <TrendingUp size={10} strokeWidth={3} />
        ) : (
          <TrendingDown size={10} strokeWidth={3} />
        )}
        <span>
          {isPositive ? `+${delta.toLocaleString()}` : delta.toLocaleString()}
        </span>
      </div>
    );
  };

  const handleRowClick = (post: Post) => {
    if (post.source === "PANTIP") return;
    setExpandedId(expandedId === post.url ? null : post.url);
  };

  const PANTIP_DEFAULT_IMAGE =
    "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=200&h=200&fit=crop";
  const VIDEO_DEFAULT_PLACEHOLDER =
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400"; // รูปแทนวิดีโอทั่วไป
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

      <div className="p-6 bg-[#f8fafc] min-h-screen font-sans text-slate-900">
        {/* Header & Sort Control */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
              <Globe className="text-indigo-600" size={28} /> Data Explorer
              Center
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 italic">
              Engagement Analysis By KeyWord
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 border border-slate-200 rounded-2xl shadow-sm">
            <span className="text-[9px] font-black text-slate-400 uppercase px-2">
              Sort by:
            </span>
            {(
              [
                "likes",
                "comments",
                "shares",
                "views",
                "engagement",
              ] as SortField[]
            ).map((key) => (
              <button
                key={key}
                onClick={() => toggleSort(key)}
                className={`px-3 py-1.5 rounded-xl text-[9px] font-black transition-all flex items-center gap-1.5 ${sortBy === key ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"}`}
              >
                {key.charAt(0).toUpperCase() + key.slice(1)}
                {sortBy === key &&
                  (sortOrder === "desc" ? (
                    <ArrowDownWideNarrow size={12} />
                  ) : (
                    <ArrowUpNarrowWide size={12} />
                  ))}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            {/* ค้นหา Keyword */}
            <div className="lg:col-span-4 space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 flex items-center gap-1.5">
                <Key size={12} /> ค้นหา Keyword / ชื่อโพสต์
              </label>
              <input
                type="text"
                placeholder="พิมพ์ชื่อโพสต์หรือผู้โพสต์..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all"
              />
            </div>

            {/* เลือก Platform */}
            <div className="lg:col-span-3 space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 flex items-center gap-1.5">
                <LayoutGrid size={12} /> แพลตฟอร์ม
              </label>
              <select
                value={filterPlatform}
                onChange={(e) => {
                  setFilterPlatform(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all appearance-none cursor-pointer"
              >
                <option value="ALL">ทุกแพลตฟอร์ม (All Platforms)</option>
                <option value="FACEBOOK">Facebook</option>
                <option value="PANTIP">Pantip</option>
                <option value="TIKTOK">TikTok</option>
                <option value="YOUTUBE">YouTube</option>
              </select>
            </div>

            {/* ช่วงวันที่ */}
            <div className="lg:col-span-5 space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 flex items-center gap-1.5">
                <Clock size={12} /> ช่วงวันที่
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold outline-none"
                />
                <div className="text-slate-300 font-bold text-[10px] uppercase font-black shrink-0">
                  to
                </div>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="space-y-4">
          {paginatedPosts.map((post) => {
            const isExpanded = expandedId === post.url;
            // ปรับการเช็คประเภท Media จากข้อมูลใหม่
            const isVideo = post.mediaType === "video";
            const isPantip = post.source === "PANTIP";
            const isFacebook = post.source === "FACEBOOK";

            // ดึงรูปแรกมาแสดงเป็น Thumbnail (ถ้าไม่มีใช้ null)
            const hasMedia = post.mediaUrls && post.mediaUrls.length > 0;
            const firstMediaUrl = hasMedia ? post.mediaUrls[0] : null;

            return (
              <div
                key={post.id}
                className={`bg-white rounded-[32px] border transition-all duration-300 ${
                  isExpanded
                    ? "border-indigo-200 shadow-xl"
                    : "border-slate-100 shadow-sm hover:shadow-md"
                } ${isPantip ? "opacity-90" : ""}`}
              >
                {/* Row Header */}
                <div
                  className={`p-5 flex flex-col lg:flex-row items-center gap-6 ${isPantip ? "cursor-not-allowed" : "cursor-pointer"}`}
                  onClick={() => !isPantip && handleRowClick(post)}
                >
                  {/* Thumbnail Image (รูปเดียว) */}
                  <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-200 shrink-0 shadow-inner">
                    <img
                      src={
                        isPantip
                          ? PANTIP_DEFAULT_IMAGE
                          : isVideo
                            ? VIDEO_DEFAULT_PLACEHOLDER
                            : hasMedia
                              ? (firstMediaUrl ?? undefined) // ตอนนี้เป็น string | undefined แล้ว
                              : isFacebook
                                ? FB_TEXT_ONLY_DEFAULT
                                : "https://via.placeholder.com/400"
                      }
                      alt="Media"
                      className="w-full h-full object-cover"
                    />
                    {isVideo && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
                        <Video size={16} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${isPantip ? "bg-purple-100 text-purple-600" : "bg-indigo-50 text-indigo-600"}`}
                      >
                        {post.source}
                      </span>
                      <span className="text-[10px] font-black text-slate-300 uppercase italic tracking-tighter">
                        {post.date}
                      </span>
                    </div>
                    {/* <h3 className="text-sm font-bold text-slate-800 line-clamp-1 leading-tight">
                      {post.content}
                    </h3> */}

                    {isPantip ? (
                      <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-800 line-clamp-1 leading-tight hover:text-purple-600 hover:underline inline-flex items-center gap-1.5 transition-colors"
                        onClick={(e) => e.stopPropagation()} // ป้องกัน event bubbling ไปยังแถว
                      >
                        {post.content}{" "}
                        <ExternalLink size={12} className="shrink-0" />
                      </a>
                    ) : (
                      <h3 className="text-sm font-bold text-slate-800 line-clamp-1 leading-tight">
                        {post.content}
                      </h3>
                    )}
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                      By: <span className="text-slate-600">{post.author}</span>
                    </p>
                  </div>

                  {/* Stats Section */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-8 shrink-0 bg-slate-50/80 p-4 rounded-[24px] border border-slate-100 min-w-[320px]">
                    {/* ... (Likes, Comments, Shares Render เหมือนเดิม) ... */}
                    <div className="text-center">
                      <div className="text-[13px] font-black text-slate-800 leading-none">
                        {post.likes.toLocaleString()}
                      </div>
                      <div className="text-[8px] font-black text-slate-400 uppercase mt-1 mb-0.5">
                        Likes
                      </div>
                      {renderDelta(post.perLike)}
                    </div>
                    <div className="text-center">
                      <div className="text-[13px] font-black text-slate-800 leading-none">
                        {post.commentsCount.toLocaleString()}
                      </div>
                      <div className="text-[8px] font-black text-slate-400 uppercase mt-1 mb-0.5">
                        Comments
                      </div>
                      {renderDelta(post.perComment)}
                    </div>
                    <div className="text-center">
                      <div className="text-[13px] font-black text-slate-800 leading-none">
                        {post.shares.toLocaleString()}
                      </div>
                      <div className="text-[8px] font-black text-slate-400 uppercase mt-1 mb-0.5">
                        Shares
                      </div>
                      {renderDelta(post.perShared)}
                    </div>
                    <div
                      className={`text-center ${isVideo ? "" : "opacity-10"}`}
                    >
                      <div className="text-[13px] font-black text-indigo-600 leading-none">
                        {isVideo ? post.views?.toLocaleString() : "-"}
                      </div>
                      <div className="text-[8px] font-black text-slate-400 uppercase mt-1 mb-0.5">
                        Views
                      </div>
                      {isVideo && renderDelta(post.perView)}
                    </div>
                  </div>

                  <div className="shrink-0 w-8 flex justify-center text-slate-300">
                    {isPantip ? (
                      <Lock size={18} />
                    ) : (
                      <ChevronDown
                        size={20}
                        className={`${isExpanded ? "rotate-180 text-indigo-600" : ""}`}
                      />
                    )}
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && !isPantip && (
                  <div className="p-6 pt-0 border-t border-slate-50 animate-in slide-in-from-top-4 duration-300">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                      {/* Left Column: Gallery & Link */}
                      <div className="lg:col-span-5 space-y-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                              <Image size={12} /> Gallery (
                              {post.mediaUrls.length} รูป)
                            </h4>
                            {post.mediaUrls.length > 1 && (
                              <span className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full uppercase italic">
                                Multi-Image
                              </span>
                            )}
                          </div>

                          {/* Multi-Image Grid Layout */}
                          <div
                            className={`grid gap-2 overflow-hidden rounded-[32px] border border-slate-100 shadow-sm ${
                              post.mediaUrls.length === 1
                                ? "grid-cols-1"
                                : "grid-cols-2"
                            }`}
                          >
                            {hasMedia ? (
                              post.mediaUrls.map((imgUrl, index) => (
                                <div
                                  key={index}
                                  className={`relative group bg-slate-100 overflow-hidden ${
                                    post.mediaUrls.length === 3 && index === 0
                                      ? "row-span-2"
                                      : ""
                                  } ${post.mediaUrls.length === 1 ? "aspect-video" : "aspect-square"}`}
                                >
                                  <img
                                    src={imgUrl}
                                    className="w-full h-full object-cover"
                                    alt="Gallery"
                                  />
                                </div>
                              ))
                            ) : (
                              /* กรณีไม่มีรูปใน List เลย ให้โชว์ Default รูปใหญ่ */
                              <div className="aspect-video bg-slate-50 flex items-center justify-center">
                                <img
                                  src={
                                    isFacebook
                                      ? FB_TEXT_ONLY_DEFAULT
                                      : "https://via.placeholder.com/400"
                                  }
                                  className="w-full h-full object-cover"
                                  alt="Default"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                          <div className="bg-slate-50 p-5 rounded-[24px] border border-slate-100 shadow-inner">
                          <div className="flex items-center gap-2 mb-2">
                             <Filter size={12} className="text-indigo-400" />
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter italic">Caption / Detail</span>
                          </div>
                          <p className="text-sm text-slate-700 font-bold leading-relaxed">{post.content}</p>
                        </div>

                        <a
                          href={post.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 w-full py-3 bg-white border-2 border-slate-100 hover:border-indigo-600 hover:text-indigo-600 text-slate-600 rounded-2xl text-[10px] font-black uppercase transition-all shadow-sm"
                        >
                          <ExternalLink size={14} /> Open Original Post
                        </a>
                      </div>

                      {/* Middle/Right Column: Content & Comments */}
                      <div className="lg:col-span-7">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                          <MessageCircle size={12} /> Top Comments
                        </h4>
                        <div className="space-y-3">
                          {post.topComments.map((comment) => (
                            <div
                              key={comment.seq}
                              className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm border-l-4 border-l-indigo-500 flex flex-col md:flex-row md:items-center gap-4"
                            >
                              <div className="flex items-center gap-3 shrink-0">
                                <div className="w-10 h-10 bg-indigo-50 rounded-2xl flex items-center justify-center font-black text-indigo-600 text-lg">
                                  {comment.seq}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-indigo-600 uppercase">
                                      {comment.user}
                                    </span>
                                    <div
                                      className={`text-[8px] font-black px-1.5 py-0.5 rounded-md ${comment.sentiment === "เชิงบวก" ? "bg-emerald-50 text-emerald-600" : comment.sentiment === "เชิงลบ" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}
                                    >
                                      {comment.sentiment}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[8px] font-bold text-slate-300 mt-0.5 uppercase tracking-tighter">
                                    <Timer size={10} /> {comment.time}
                                  </div>
                                </div>
                              </div>
                              <div className="flex-1 bg-slate-50/50 p-3 rounded-2xl border border-slate-50">
                                <p className="text-xs text-slate-700 font-bold leading-snug italic">
                                  "{comment.text}"
                                </p>
                              </div>
                              <div className="shrink-0 text-[10px] font-black text-slate-300 uppercase px-2">
                                <Hash
                                  size={12}
                                  className="inline mr-1 opacity-50"
                                />
                                {comment.seq}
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
          })}
        </div>

        <div className="mt-8 flex justify-between items-center px-2">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-100">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="p-2 rounded-lg hover:bg-slate-50 disabled:opacity-20"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="p-2 rounded-lg hover:bg-slate-50 disabled:opacity-20"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default DataExploer_WORD_2_Page;
