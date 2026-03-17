import React from "react";
import { 
  X, Trash2, CheckCircle, Clock, Tag, 
  ChevronRight, ListTodo, History, AlertCircle,
  Calendar, AlignLeft, Layout
} from "lucide-react";

const TaskDetailPanel = ({ task, onClose }) => {
  if (!task) return null;

  // Hệ thống màu sắc đồng bộ với Taskcard và TaskModal
  const PRIORITY_MAP = {
    HIGH: { bg: "bg-red-50", text: "text-red-600", border: "border-red-100", dot: "bg-red-500" },
    MEDIUM: { bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100", dot: "bg-amber-500" },
    LOW: { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100", dot: "bg-emerald-500" }
  };

  const style = PRIORITY_MAP[task.priority] || PRIORITY_MAP.LOW;

  return (
    <div className="fixed right-0 top-0 w-[420px] h-full bg-white border-l border-gray-200 shadow-2xl z-[100] flex flex-col animate-in slide-in-from-right duration-300">
      
      {/* Header: Đưa nút Close về góc và thêm tiêu đề phụ */}
      <div className="p-6 border-b border-gray-50 flex justify-between items-start bg-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layout size={14} className="text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Task Information</span>
          </div>
          <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">Chi tiết công việc</h2>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-400 hover:text-gray-600 hover:rotate-90"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Content: Cuộn mượt mà */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
        
        {/* Title & Category Section */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold uppercase border border-blue-100">
              {task.category || "General"}
            </span>
            {task.tags?.map((tag, idx) => (
              <span key={idx} className="px-3 py-1 rounded-lg bg-gray-50 text-gray-500 text-[10px] font-bold uppercase border border-gray-100 flex items-center gap-1">
                <Tag size={10} /> {tag}
              </span>
            ))}
          </div>
          <h3 className="text-2xl font-bold text-gray-800 leading-tight">
            {task.title}
          </h3>
          
          {/* State Pattern UI (Dành cho logic trạng thái) */}
          <div className="flex items-center gap-1 p-1 bg-gray-50 rounded-2xl w-fit border border-gray-100">
            {['TODO', 'DOING', 'DONE'].map((status) => (
              <button 
                key={status}
                className={`px-4 py-1.5 text-[10px] font-extrabold rounded-xl transition-all ${
                  task.status === status 
                    ? 'bg-white text-blue-600 shadow-sm border border-gray-100' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Info Grid: Priority & Deadline */}
        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-3xl border-2 ${style.bg} ${style.border} relative overflow-hidden`}>
             <div className={`absolute top-0 right-0 p-2 opacity-10 ${style.text}`}>
                <AlertCircle size={40} />
             </div>
             <p className={`text-[10px] font-black uppercase tracking-widest ${style.text} mb-1`}>Độ ưu tiên</p>
             <p className={`text-sm font-bold ${style.text}`}>{task.priority}</p>
          </div>

          <div className="p-4 rounded-3xl border-2 border-gray-50 bg-gray-50/30 relative overflow-hidden text-gray-600">
             <div className="absolute top-0 right-0 p-2 opacity-10">
                <Calendar size={40} />
             </div>
             <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Hạn chót</p>
             <p className="text-sm font-bold">{task.deadline || "Chưa đặt"}</p>
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-3">
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <AlignLeft size={14} className="text-blue-500" /> Mô tả công việc
          </h4>
          <div className="text-sm text-gray-600 leading-relaxed bg-white border border-gray-100 p-5 rounded-3xl shadow-sm">
            {task.description || "Không có nội dung mô tả cụ thể."}
          </div>
        </div>

        {/* Composite Pattern Section (Subtasks) */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <ListTodo size={14} className="text-blue-500" /> Công việc con
            </h4>
            <span className="text-[10px] font-bold bg-gray-100 px-2 py-0.5 rounded-full text-gray-400">0 tasks</span>
          </div>
          <div className="border-2 border-dashed border-gray-100 rounded-3xl p-8 flex flex-col items-center justify-center bg-gray-50/20">
             <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                <Plus size={20} className="text-gray-300" />
             </div>
             <span className="text-[11px] font-bold text-gray-400">Sử dụng Composite Pattern để thêm Subtask</span>
          </div>
        </div>

        {/* Observer Pattern Section (History Log) */}
        <div className="space-y-4 pb-4">
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <History size={14} className="text-blue-500" /> Lịch sử hoạt động
          </h4>
          <div className="space-y-5 border-l-2 border-blue-50 ml-2 pl-6">
            <div className="relative">
              <div className="absolute -left-[31px] top-0 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-50"></div>
              <p className="text-xs font-bold text-gray-700">Công việc được tạo</p>
              <p className="text-[10px] text-gray-400 mt-1 font-medium">17/03/2026 - Hệ thống tự động ghi nhận</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions Footer */}
      <div className="p-6 border-t border-gray-100 bg-white flex gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
        <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-4 flex items-center justify-center gap-2 shadow-xl shadow-blue-100 transition-all font-bold text-sm active:scale-95 group">
          <CheckCircle size={18} className="group-hover:scale-110 transition-transform" />
          Hoàn thành
        </button>

        <button className="w-16 h-14 bg-red-50 hover:bg-red-500 hover:text-white text-red-500 rounded-2xl flex items-center justify-center transition-all active:scale-95 border border-red-100 group">
          <Trash2 size={20} className="group-hover:rotate-12 transition-transform" />
        </button>
      </div>

    </div>
  );
};

// Component helper cho icon dấu cộng (Plus) nếu bạn chưa import
const Plus = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

export default TaskDetailPanel;