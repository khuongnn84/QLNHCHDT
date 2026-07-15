import React, { useState, useRef } from "react";
import { 
  Award, 
  FileSpreadsheet, 
  Upload, 
  TrendingUp, 
  BarChart2, 
  PieChart, 
  HelpCircle, 
  RefreshCw, 
  Sliders, 
  Search, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  ArrowRight,
  Download,
  Info,
  ChevronLeft,
  ChevronRight,
  Database,
  Grid,
  Menu,
  X
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  PieChart as RePieChart, 
  Pie, 
  AreaChart, 
  Area, 
  ReferenceLine 
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { defaultQuestions } from "./defaultData";
import { QuestionData } from "./types";
import { 
  calculateStats, 
  calculateDifficultyDistribution, 
  calculateCDRStats, 
  calculateDistractorStats, 
  calculateScoreDistribution, 
  parseExcelFile, 
  downloadExcelTemplate,
  getCDR
} from "./utils";

export default function App() {
  // State variables
  const [questions, setQuestions] = useState<QuestionData[]>(defaultQuestions);
  const [activeTab, setActiveTab] = useState<"dashboard" | "table" | "guide">("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCustomData, setIsCustomData] = useState(false);
  const [fileName, setFileName] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState<"all" | "Nhớ" | "Hiểu" | "Vận dụng">("all");
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionData | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic calculations based on loaded questions
  const stats = calculateStats(questions);
  const difficultyData = calculateDifficultyDistribution(questions);
  const cdrData = calculateCDRStats(questions);
  const distractorData = calculateDistractorStats(questions);
  const scoreData = calculateScoreDistribution(stats.avgScore, 1.23);

  // Handle Excel upload
  const handleFileUpload = async (file: File) => {
    try {
      setUploadError(null);
      setUploadSuccess(false);
      const parsed = await parseExcelFile(file);
      setQuestions(parsed);
      setIsCustomData(true);
      setFileName(file.name);
      setUploadSuccess(true);
      setCurrentPage(1);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err: any) {
      setUploadError(err.message || "Đã xảy ra lỗi khi tải dữ liệu.");
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Restore default dataset
  const handleRestoreDefault = () => {
    setQuestions(defaultQuestions);
    setIsCustomData(false);
    setFileName("");
    setUploadError(null);
    setCurrentPage(1);
  };

  // Filtered questions for the table view
  const filteredQuestions = questions.filter(q => {
    const matchesSearch = 
      q.Code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.NoiDungCauHoi.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = levelFilter === "all" || q.MucDoNhanThuc_Ten === levelFilter;
    return matchesSearch && matchesLevel;
  });

  // Pagination helper
  const totalPages = Math.ceil(filteredQuestions.length / itemsPerPage);
  const paginatedQuestions = filteredQuestions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Trigger file selection dialog
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-800">
      {/* Mobile Sidebar overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 transition-transform duration-300 lg:static lg:translate-x-0 shrink-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Award className="w-5 h-5 text-white" id="app-logo-icon" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">D-ANALYSIS</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="mt-4 flex-1 px-4 space-y-1">
          <button
            onClick={() => { setActiveTab("dashboard"); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${
              activeTab === "dashboard"
                ? "bg-blue-600/20 text-blue-400 border-l-4 border-blue-500 rounded-r"
                : "text-slate-400 hover:text-white hover:bg-slate-800/30"
            }`}
            id="tab-dashboard"
          >
            <Grid className="w-5 h-5" />
            <span className="text-sm font-medium">Tổng Quan</span>
          </button>
          
          <button
            onClick={() => { setActiveTab("table"); setCurrentPage(1); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${
              activeTab === "table"
                ? "bg-blue-600/20 text-blue-400 border-l-4 border-blue-500 rounded-r"
                : "text-slate-400 hover:text-white hover:bg-slate-800/30"
            }`}
            id="tab-table"
          >
            <FileText className="w-5 h-5" />
            <span className="text-sm font-medium">Chi tiết câu hỏi ({questions.length})</span>
          </button>
          
          <button
            onClick={() => { setActiveTab("guide"); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${
              activeTab === "guide"
                ? "bg-blue-600/20 text-blue-400 border-l-4 border-blue-500 rounded-r"
                : "text-slate-400 hover:text-white hover:bg-slate-800/30"
            }`}
            id="tab-guide"
          >
            <Upload className="w-5 h-5" />
            <span className="text-sm font-medium">Nhập File Excel</span>
          </button>
        </nav>

        <div className="p-6 bg-slate-800/50 mt-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center text-white text-xs font-bold">Admin</div>
            <div>
              <p className="text-sm text-white font-medium">Quản Trị Viên</p>
              <p className="text-xs text-slate-400">v1.4.0</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50 overflow-hidden h-full">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="mr-3 p-2 text-slate-500 hover:text-slate-800 lg:hidden rounded-lg hover:bg-slate-100"
              id="btn-toggle-sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold text-slate-800 md:text-base">Bảng Điều Khiển Dữ Liệu PDF/Excel</h1>
              <p className="text-[9px] font-medium text-slate-400 uppercase tracking-wider hidden sm:block">Dashboard Phân Tích Đề Thi</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={downloadExcelTemplate}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 bg-white text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50 transition active:scale-95"
              id="btn-download-template"
            >
              <Download className="w-3.5 h-3.5" />
              Tải file mẫu Excel
            </button>
            <button
              onClick={triggerFileSelect}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition active:scale-95 shadow-sm"
              id="btn-upload-excel"
            >
              <Upload className="w-3.5 h-3.5" />
              Tải lên
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={onFileChange}
              accept=".xlsx, .xls"
              className="hidden"
            />
            {isCustomData && (
              <button
                onClick={handleRestoreDefault}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-red-200 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition active:scale-95"
                id="btn-restore-default"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Khôi phục gốc
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Content Pane */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          {/* Toast notifications */}
          <AnimatePresence>
          {uploadError && (
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm"
              id="upload-error-banner"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-red-800">Lỗi phân tích dữ liệu Excel</h3>
                <p className="mt-1 text-xs text-red-700">{uploadError}</p>
              </div>
              <button 
                onClick={() => setUploadError(null)}
                className="text-red-400 hover:text-red-600"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {uploadSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 shadow-sm"
              id="upload-success-banner"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-green-800">Tải file thành công!</h3>
                <p className="text-xs text-green-700">Đã nạp {questions.length} câu hỏi phân tích từ file: <strong>{fileName}</strong></p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Source state indicator */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isCustomData ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
              <Database className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trạng thái nguồn dữ liệu</p>
              <h2 className="text-sm font-bold text-slate-800">
                {isCustomData ? `Đang sử dụng dữ liệu tự chọn: ${fileName}` : "Đang sử dụng dữ liệu mẫu trích xuất từ DL.pdf"}
              </h2>
            </div>
          </div>
          <div className="flex items-center">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${isCustomData ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${isCustomData ? 'bg-emerald-500' : 'bg-blue-500'}`} />
              {isCustomData ? "Đã nhập Excel" : "Hệ thống chuẩn"}
            </span>
          </div>
        </div>

        {/* Dynamic Tab Contents */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Top 5 KPI Cards Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Card 1: Tổng số kỳ thi */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
                className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                id="kpi-card-1"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileSpreadsheet className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Tổng số kỳ thi</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900">{stats.totalExams}</h3>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <span className="inline-block">▲ +12%</span>
                  <span className="text-slate-400 font-normal">so với kỳ trước</span>
                </div>
              </motion.div>

              {/* Card 2: Tổng số thí sinh */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                id="kpi-card-2"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Tổng số thí sinh</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900">{stats.totalStudents.toLocaleString("vi-VN")}</h3>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <span className="inline-block">▲ +8.7%</span>
                  <span className="text-slate-400 font-normal">so với kỳ trước</span>
                </div>
              </motion.div>

              {/* Card 3: Tổng số câu hỏi */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
                className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                id="kpi-card-3"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <HelpCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Tổng số câu hỏi</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900">{stats.totalQuestions.toLocaleString("vi-VN")}</h3>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <span className="inline-block">▲ +15%</span>
                  <span className="text-slate-400 font-normal">so với kỳ trước</span>
                </div>
              </motion.div>

              {/* Card 4: Điểm trung bình */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                id="kpi-card-4"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Điểm trung bình</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900">
                      {stats.avgScore.toLocaleString("vi-VN")} <span className="text-xs font-normal text-slate-400">/ 10</span>
                    </h3>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <span className="inline-block">▲ +0.45</span>
                  <span className="text-slate-400 font-normal">so với kỳ trước</span>
                </div>
              </motion.div>

              {/* Card 5: Tỷ lệ đạt */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.25 }}
                className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                id="kpi-card-5"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <PieChart className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Tỷ lệ đạt (≥5 điểm)</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900">
                      {stats.passRate.toLocaleString("vi-VN")}%
                    </h3>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <span className="inline-block">▲ +6.3%</span>
                  <span className="text-slate-400 font-normal">so với kỳ trước</span>
                </div>
              </motion.div>
            </div>

            {/* Analysis Grid (Mockup Style - 4 sections, identical formatting) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              
              {/* Section 1: PHÂN TÍCH CÂU HỎI */}
              <motion.section 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition duration-300"
                id="analysis-panel-1"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/10">
                      <HelpCircle className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                        PHÂN TÍCH CÂU HỎI
                      </h3>
                      <p className="text-xs font-medium text-slate-400">
                        Đánh giá chất lượng và mức độ discrimination của câu hỏi
                      </p>
                    </div>
                  </div>

                  {/* Metrics and Chart Wrapper */}
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {/* Left stats panel */}
                    <div className="flex flex-row justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-col sm:justify-start sm:gap-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Độ khó TB</p>
                        <p className="font-display text-2xl font-black text-blue-600">
                          {(1 - stats.avgScore / 10).toFixed(2).replace(".", ",")}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Độ phân biệt TB</p>
                        <p className="font-display text-2xl font-black text-blue-600">0,34</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tỷ lệ đạt TB</p>
                        <p className="font-display text-2xl font-black text-blue-600">
                          {Math.round(stats.passRate)}%
                        </p>
                      </div>
                    </div>

                    {/* Chart panel */}
                    <div className="col-span-2 h-44">
                      <p className="mb-2 text-center text-xs font-bold text-slate-600">Phân bố độ khó câu hỏi</p>
                      <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={difficultyData} margin={{ top: 15, right: 10, left: -25, bottom: 0 }}>
                          <XAxis 
                            dataKey="range" 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#64748B", fontSize: 9, fontWeight: 500 }}
                          />
                          <YAxis 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#94A3B8", fontSize: 9 }}
                            tickFormatter={(v) => `${v}%`}
                          />
                          <Tooltip 
                            cursor={{ fill: "rgba(37, 99, 235, 0.04)" }}
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                                    <p className="text-[11px] font-bold text-slate-500">Mức độ khó</p>
                                    <p className="font-display text-sm font-black text-blue-600">{payload[0].value}% số câu hỏi</p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="percentage" radius={[4, 4, 0, 0]} barSize={28}>
                            {difficultyData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => { setActiveTab("table"); setLevelFilter("all"); }}
                  className="mt-6 flex items-center justify-center gap-1.5 self-center text-xs font-bold text-blue-600 transition hover:text-blue-800"
                  id="btn-detail-1"
                >
                  Xem chi tiết <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </motion.section>

              {/* Section 2: PHÂN TÍCH CHUẨN ĐẦU RA HỌC PHẦN */}
              <motion.section 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition duration-300"
                id="analysis-panel-2"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-500/10">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                        PHÂN TÍCH CHUẨN ĐẦU RA HỌC PHẦN
                      </h3>
                      <p className="text-xs font-medium text-slate-400">
                        Đo lường mức độ đạt được chuẩn đầu ra của học phần
                      </p>
                    </div>
                  </div>

                  {/* Metrics and Chart Wrapper */}
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {/* Left stats panel */}
                    <div className="flex flex-row justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-col sm:justify-start sm:gap-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Số chuẩn đầu ra</p>
                        <p className="font-display text-2xl font-black text-emerald-600">12</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Đạt TB</p>
                        <p className="font-display text-2xl font-black text-emerald-600">78%</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">CĐR đạt &gt;=70%</p>
                        <p className="font-display text-2xl font-black text-emerald-600">9/12</p>
                      </div>
                    </div>

                    {/* Chart panel */}
                    <div className="col-span-2 h-44">
                      <p className="mb-1 text-center text-xs font-bold text-slate-600">Mức độ đạt chuẩn đầu ra</p>
                      <ResponsiveContainer width="100%" height="95%">
                        <BarChart 
                          data={cdrData} 
                          layout="vertical" 
                          margin={{ top: 0, right: 15, left: -15, bottom: 0 }}
                        >
                          <XAxis 
                            type="number" 
                            domain={[0, 100]} 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#94A3B8", fontSize: 8 }}
                            tickFormatter={(v) => `${v}%`}
                          />
                          <YAxis 
                            type="category" 
                            dataKey="cdrCode" 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#475569", fontSize: 7, fontWeight: 700 }}
                          />
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                                    <p className="text-[11px] font-bold text-slate-500">{payload[0].payload.cdrCode}</p>
                                    <p className="font-display text-xs font-bold text-emerald-600">Đạt: {payload[0].value}%</p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="passRate" radius={[0, 4, 4, 0]} barSize={7}>
                            {cdrData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={entry.passRate >= 70 ? "#10B981" : "#F59E0B"} 
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => { setActiveTab("table"); setLevelFilter("all"); }}
                  className="mt-6 flex items-center justify-center gap-1.5 self-center text-xs font-bold text-emerald-600 transition hover:text-emerald-800"
                  id="btn-detail-2"
                >
                  Xem chi tiết <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </motion.section>

              {/* Section 3: PHÂN TÍCH ĐÁP ÁN NHIỄU */}
              <motion.section 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition duration-300"
                id="analysis-panel-3"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/10">
                      <PieChart className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                        PHÂN TÍCH ĐÁP ÁN NHIỄU
                      </h3>
                      <p className="text-xs font-medium text-slate-400">
                        Đánh giá hiệu quả của các phương án nhiễu trong câu hỏi trắc nghiệm
                      </p>
                    </div>
                  </div>

                  {/* Metrics and Chart Wrapper */}
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {/* Left stats panel */}
                    <div className="flex flex-row justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-col sm:justify-start sm:gap-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Số câu hỏi TN</p>
                        <p className="font-display text-2xl font-black text-indigo-600">1.584</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tỷ lệ nhiễu tốt TB</p>
                        <p className="font-display text-2xl font-black text-indigo-600">63%</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Nhiễu không h.quả</p>
                        <p className="font-display text-2xl font-black text-indigo-600">18%</p>
                      </div>
                    </div>

                    {/* Chart panel */}
                    <div className="col-span-2 flex flex-col justify-center h-44">
                      <p className="mb-2 text-center text-xs font-bold text-slate-600">Phân loại hiệu quả đáp án nhiễu</p>
                      <div className="flex h-full items-center justify-center gap-4">
                        <div className="h-32 w-32 shrink-0">
                          <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                              <Pie
                                data={distractorData}
                                cx="50%"
                                cy="50%"
                                innerRadius={24}
                                outerRadius={42}
                                paddingAngle={3}
                                dataKey="value"
                              >
                                {distractorData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip 
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    return (
                                      <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                                        <p className="text-[10px] font-bold text-slate-500">{payload[0].name}</p>
                                        <p className="font-display text-xs font-extrabold" style={{ color: payload[0].payload.color }}>
                                          {payload[0].payload.percentage}% ({payload[0].value} câu)
                                        </p>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                            </RePieChart>
                          </ResponsiveContainer>
                        </div>
                        {/* Legend */}
                        <div className="flex flex-col gap-2">
                          {distractorData.map((d, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                              <span className="text-[10px] font-bold text-slate-600">{d.name}</span>
                              <span className="text-[10px] font-medium text-slate-400">({d.percentage}%)</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => { setActiveTab("table"); setLevelFilter("all"); }}
                  className="mt-6 flex items-center justify-center gap-1.5 self-center text-xs font-bold text-indigo-600 transition hover:text-indigo-800"
                  id="btn-detail-3"
                >
                  Xem chi tiết <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </motion.section>

              {/* Section 4: PHÂN TÍCH ĐỘ LỆCH */}
              <motion.section 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition duration-300"
                id="analysis-panel-4"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-500/10">
                      <Award className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                        PHÂN TÍCH ĐỘ LỆCH
                      </h3>
                      <p className="text-xs font-medium text-slate-400">
                        Phân tích sự phân bố điểm và độ lệch chuẩn của bài thi
                      </p>
                    </div>
                  </div>

                  {/* Metrics and Chart Wrapper */}
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {/* Left stats panel */}
                    <div className="flex flex-row justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-col sm:justify-start sm:gap-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Độ lệch chuẩn</p>
                        <p className="font-display text-2xl font-black text-teal-600">1,23</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Độ lệch TB</p>
                        <p className="font-display text-2xl font-black text-teal-600">-0,12</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hệ số biến thiên</p>
                        <p className="font-display text-2xl font-black text-teal-600">18,1%</p>
                      </div>
                    </div>

                    {/* Chart panel */}
                    <div className="col-span-2 h-44">
                      <p className="mb-2 text-center text-xs font-bold text-slate-600">Phân bố điểm</p>
                      <ResponsiveContainer width="100%" height="90%">
                        <AreaChart data={scoreData} margin={{ top: 15, right: 5, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0D9488" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#0D9488" stopOpacity={0.01}/>
                            </linearGradient>
                          </defs>
                          <XAxis 
                            dataKey="score" 
                            type="number"
                            domain={[0, 10]}
                            ticks={[0, 2, 4, 6, 8, 10]}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#64748B", fontSize: 9 }}
                          />
                          <YAxis 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#94A3B8", fontSize: 9 }}
                            tickFormatter={(v) => `${Math.round(v)}%`}
                          />
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                                    <p className="text-[10px] font-bold text-slate-400">Điểm số: {payload[0].payload.score}</p>
                                    <p className="font-display text-xs font-extrabold text-teal-600">Tỷ lệ: {payload[0].value}% thí sinh</p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="percentage" 
                            stroke="#0D9488" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorPercentage)" 
                          />
                          <ReferenceLine 
                            x={stats.avgScore} 
                            stroke="#0D9488" 
                            strokeDasharray="3 3"
                            label={{ 
                              value: `TB: ${stats.avgScore}`, 
                              position: 'top', 
                              fill: '#0D9488', 
                              fontSize: 10, 
                              fontWeight: 700 
                            }} 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => { setActiveTab("table"); setLevelFilter("all"); }}
                  className="mt-6 flex items-center justify-center gap-1.5 self-center text-xs font-bold text-teal-600 transition hover:text-teal-800"
                  id="btn-detail-4"
                >
                  Xem chi tiết <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </motion.section>

            </div>
          </div>
        )}

        {/* Tab Content: Detailed Table View */}
        {activeTab === "table" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            id="data-table-view"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-center">
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900">Chi tiết Ngân hàng Câu hỏi</h3>
                <p className="text-xs font-medium text-slate-400">Danh sách câu hỏi phân tích từ tập dữ liệu đề thi hiện tại</p>
              </div>

              {/* Filtering Controls */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Search Box */}
                <div className="relative w-full max-w-xs md:w-64">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    placeholder="Tìm mã hoặc nội dung..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-xs font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
                    id="table-search-input"
                  />
                </div>

                {/* Level Select */}
                <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                  {(["all", "Nhớ", "Hiểu", "Vận dụng"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => { setLevelFilter(lvl); setCurrentPage(1); }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${levelFilter === lvl ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
                      id={`filter-level-${lvl}`}
                    >
                      {lvl === "all" ? "Tất cả" : lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Questions Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="py-4 px-3">Mã câu hỏi</th>
                    <th className="py-4 px-3">Nội dung câu hỏi</th>
                    <th className="py-4 px-3 text-center">Mức độ</th>
                    <th className="py-4 px-3 text-center">Xuất hiện</th>
                    <th className="py-4 px-3 text-center">Đề kiểm tra</th>
                    <th className="py-4 px-3 text-right">Lượt đúng</th>
                    <th className="py-4 px-3 text-right">Lượt sai</th>
                    <th className="py-4 px-3 text-right">Tỷ lệ đúng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {paginatedQuestions.map((q) => (
                    <tr 
                      key={q.Code} 
                      onClick={() => setSelectedQuestion(q)}
                      className="group cursor-pointer hover:bg-blue-50/40 transition"
                    >
                      <td className="py-3 px-3 font-mono font-bold text-blue-600 group-hover:underline">
                        {q.Code}
                      </td>
                      <td className="py-3 px-3 max-w-xs truncate font-medium text-slate-700">
                        {q.NoiDungCauHoi}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block rounded-md px-2 py-0.5 font-bold ${
                          q.MucDoNhanThuc_Ten === "Nhớ" ? "bg-blue-50 text-blue-600" :
                          q.MucDoNhanThuc_Ten === "Hiểu" ? "bg-amber-50 text-amber-600" :
                          "bg-purple-50 text-purple-600"
                        }`}>
                          {q.MucDoNhanThuc_Ten}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-600">{q.SoDeXuatHien}</td>
                      <td className="py-3 px-3 text-center font-medium text-slate-400">{q.TotalDe}</td>
                      <td className="py-3 px-3 text-right font-semibold text-emerald-600">{q.SoLuotTraLoiDung}</td>
                      <td className="py-3 px-3 text-right font-semibold text-red-500">{q.SoLuotTraLoiSai}</td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <span className="font-bold text-slate-800">{q.TyLeTraLoiDung_Percent}%</span>
                          <div className="h-1.5 w-12 rounded-full bg-slate-100 overflow-hidden hidden sm:block">
                            <div 
                              className="h-full bg-emerald-500" 
                              style={{ width: `${q.TyLeTraLoiDung_Percent}%` }} 
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredQuestions.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center">
                        <div className="flex flex-col items-center justify-center gap-3 text-slate-400">
                          <AlertTriangle className="h-8 w-8 text-slate-300" />
                          <p className="text-sm font-bold">Không tìm thấy câu hỏi nào phù hợp</p>
                          <p className="text-xs">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-semibold text-slate-400">
                  Hiển thị {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredQuestions.length)} trong tổng số {filteredQuestions.length} câu hỏi
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent"
                    id="btn-prev-page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs font-bold text-slate-700">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent"
                    id="btn-next-page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Tab Content: Guide & Setup */}
        {activeTab === "guide" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-3"
            id="user-guide-view"
          >
            {/* Template Card and Instructions */}
            <div className="md:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900">Hướng dẫn chuẩn bị dữ liệu</h3>
                <p className="text-xs font-medium text-slate-400">Để hệ thống phân tích đúng các chỉ số, file Excel tải lên cần tuân thủ đúng cấu trúc cột.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">1. Định dạng Tên Cột</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Hệ thống tự động phát hiện cả tiêu đề cột bằng <strong>tiếng Việt có dấu</strong> hoặc <strong>tiếng Anh (không dấu)</strong>. Ví dụ:
                  </p>
                  <ul className="mt-2 list-disc list-inside text-xs text-slate-600 space-y-1 pl-1">
                    <li><code>Code</code> hoặc <code>Mã câu hỏi</code></li>
                    <li><code>NoiDungCauHoi</code> hoặc <code>Nội dung</code></li>
                    <li><code>MucDoNhanThuc_Ten</code> hoặc <code>Mức độ</code></li>
                    <li><code>SoLuotTraLoiDung</code> hoặc <code>Số lượt đúng</code></li>
                    <li><code>SoLuotTraLoiSai</code> hoặc <code>Số lượt sai</code></li>
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">2. Mã hóa Chuẩn đầu ra (CDR)</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Mã chuẩn đầu ra được trích xuất trực tiếp từ cột <strong>Code</strong>. Nên đặt mã câu hỏi theo mẫu:
                    <br />
                    <code className="mt-1 inline-block bg-blue-50 text-blue-700 font-mono px-2 py-0.5 rounded text-[10px]">XX_M[Module]_C[Chuẩn_Đầu_Ra]_TTT</code>
                    <br />
                    Ví dụ: <code>03_M1_C1_001</code> tương đương với <strong>CDR 1</strong>.
                  </p>
                </div>
              </div>

              {/* Template Download Prompt */}
              <div className="flex items-center justify-between rounded-2xl bg-blue-50 p-5 border border-blue-100">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Download className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-blue-900">Tải tệp Excel mẫu tiêu chuẩn</h4>
                    <p className="text-xs text-blue-700 mt-1">Sử dụng tệp này để điền dữ liệu câu hỏi của bạn và tải lên lại.</p>
                  </div>
                </div>
                <button
                  onClick={downloadExcelTemplate}
                  className="rounded-lg bg-white border border-blue-200 px-4 py-2 text-xs font-bold text-blue-600 shadow-sm transition hover:bg-slate-50 active:scale-95"
                >
                  Tải xuống
                </button>
              </div>
            </div>

            {/* Side Drag Box */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
              className={`rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-8 text-center cursor-pointer transition ${
                isDragging 
                  ? "border-blue-500 bg-blue-50/60" 
                  : "border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100/50"
              }`}
              id="file-dropzone"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-md text-blue-600 mb-4">
                <Upload className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-800">Kéo thả file Excel vào đây</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-[200px]">
                Hoặc nhấp vào đây để chọn tệp từ máy tính của bạn (.xlsx hoặc .xls)
              </p>
              <span className="mt-4 rounded-lg bg-blue-50 text-blue-700 px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
                Hỗ trợ Excel / CSV
              </span>
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-slate-200/80 py-6 text-center text-xs font-medium text-slate-400 shrink-0">
          <p>© 2026 Dashboard Phân Tích Đề Thi. Tất cả các tính năng hoạt động 100% offline tại trình duyệt.</p>
        </footer>
        </div>
      </main>

      {/* Detail Modal for Selected Question */}
      <AnimatePresence>
        {selectedQuestion && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedQuestion(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              id="modal-backdrop"
            />

            {/* Modal Body */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
              id="question-detail-modal"
            >
              {/* Modal Header */}
              <div className="border-b border-slate-100 bg-slate-50 p-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-blue-600">{selectedQuestion.Code}</span>
                  <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    selectedQuestion.MucDoNhanThuc_Ten === "Nhớ" ? "bg-blue-50 text-blue-600" :
                    selectedQuestion.MucDoNhanThuc_Ten === "Hiểu" ? "bg-amber-50 text-amber-600" :
                    "bg-purple-50 text-purple-600"
                  }`}>
                    Mức độ {selectedQuestion.MucDoNhanThuc_Ten}
                  </span>
                </div>
                <button 
                  onClick={() => setSelectedQuestion(null)}
                  className="rounded-full bg-white border border-slate-200 p-1 text-slate-400 hover:text-slate-600 transition"
                  id="btn-close-modal"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body Contents */}
              <div className="p-6 space-y-5">
                <div>
                  <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Nội dung câu hỏi</h4>
                  <p className="text-xs font-medium text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    {selectedQuestion.NoiDungCauHoi}
                  </p>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-slate-100 p-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tỷ lệ trả lời đúng</p>
                    <p className="font-display text-xl font-black text-emerald-600 mt-1">{selectedQuestion.TyLeTraLoiDung_Percent}%</p>
                    <p className="text-[10px] text-slate-400 mt-1">Đạt chuẩn đánh giá học phần</p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 p-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Độ khó chỉ định</p>
                    <p className="font-display text-xl font-black text-blue-600 mt-1">
                      {(1 - selectedQuestion.TyLeTraLoiDung_Percent / 100).toFixed(2).replace(".", ",")}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">Khoảng cách p-value tối ưu</p>
                  </div>
                </div>

                {/* Details list */}
                <div className="space-y-2.5 rounded-2xl bg-slate-50/50 p-4 border border-slate-100 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Số lần đề xuất hiện:</span>
                    <span className="font-bold text-slate-800">{selectedQuestion.SoDeXuatHien} lần</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Số đề thi đánh giá:</span>
                    <span className="font-bold text-slate-800">{selectedQuestion.TotalDe} đề</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Chuẩn đầu ra (CDR):</span>
                    <span className="font-bold text-blue-600 underline">{getCDR(selectedQuestion.Code)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Tổng số lượt trả lời đúng:</span>
                    <span className="font-bold text-emerald-600">{selectedQuestion.SoLuotTraLoiDung} lượt</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Tổng số lượt trả lời sai:</span>
                    <span className="font-bold text-red-500">{selectedQuestion.SoLuotTraLoiSai} lượt</span>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t border-slate-100 bg-slate-50/50 p-4 flex justify-end">
                <button
                  onClick={() => setSelectedQuestion(null)}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-95"
                >
                  Đóng lại
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
