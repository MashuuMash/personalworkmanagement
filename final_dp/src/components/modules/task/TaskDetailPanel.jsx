import React, { useState, useEffect } from "react";
import {
  X, Trash2, CheckCircle, Clock, Tag,
  History, CalendarDays, AlignLeft, Layout,
  Target, LayoutList, Flag, Subtitles, Edit3
} from "lucide-react";

// Thêm onComplete và onDelete vào props
const TaskDetailPanel = ({ task, onClose, onComplete, onDelete, onEdit }) => {
  const [history, setHistory] = useState([]);
  const [subtasks, setSubtasks] = useState([]);

  // Hệ thống màu sắc
  const PRIORITY_MAP = {
    HIGH: { bg: "bg-red-50", text: "text-red-600", border: "border-red-100", dot: "bg-red-500" },
    MEDIUM: { bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100", dot: "bg-amber-500" },
    LOW: { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100", dot: "bg-emerald-500" }
  };

  const style = task ? (PRIORITY_MAP[task.priority] || PRIORITY_MAP.LOW) : PRIORITY_MAP.LOW;

  const formatDate = (dateString) => {
    if (!dateString) return "Chưa đặt";
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  };

  // Fetch History
  useEffect(() => {
    if (task?.id) {
      fetch(`http://localhost:8080/api/tasks/${task.id}/history`, { credentials: 'include' })
        .then(res => res.json())
        .then(data => setHistory(data))
        .catch(err => console.error("Lỗi lấy lịch sử:", err));
    }
  }, [task?.id]);

  // Fetch Subtasks
  useEffect(() => {
    if (task?.id) {
      fetch(`http://localhost:8080/api/tasks/${task.id}/subtasks`, { credentials: 'include' })
        .then(res => res.json())
        .then(data => setSubtasks(data))
        .catch(err => console.error("Lỗi lấy subtasks:", err));
    }
  }, [task?.id]);

  if (!task) return null;

  return (
    <div className="fixed right-0 top-0 w-[420px] h-full bg-white border-l border-gray-200 shadow-2xl z-[100] flex flex-col animate-in slide-in-from-right duration-300">

      {/* Header */}
      <div className="p-6 border-b border-gray-50 flex justify-between items-start bg-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target size={14} className="text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Task Information</span>
          </div>
          <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">Chi tiết công việc</h2>
        </div>
        <button
          onClick={() => onEdit(task)} // Gọi hàm mở modal sửa
          className="p-2 hover:bg-blue-50 rounded-xl transition-all text-gray-400 hover:text-blue-600"
        >
          <Edit3 size={20} />
        </button>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-400 hover:text-gray-600 hover:rotate-90"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">

        {/* Title & Status */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold uppercase border border-blue-100">
              {task.categoryId || "General"}
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 leading-tight">
            {task.title}
          </h3>

          <div className="flex items-center gap-1 p-1 bg-gray-50 rounded-2xl w-fit border border-gray-100">
            {['TODO', 'IN_PROGRESS', 'DONE'].map((status) => (
              <div
                key={status}
                className={`px-4 py-1.5 text-[10px] font-extrabold rounded-xl transition-all ${task.status === status
                    ? 'bg-white text-blue-600 shadow-sm border border-gray-100'
                    : 'text-gray-400'
                  }`}
              >
                {status}
              </div>
            ))}
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-3xl border-2 ${style.bg} ${style.border}`}>
            <p className={`text-[10px] font-black uppercase tracking-widest ${style.text} mb-1`}>Độ ưu tiên</p>
            <p className={`text-sm font-bold ${style.text}`}>{task.priority}</p>
          </div>

          <div className="p-4 rounded-3xl border-2 border-gray-50 bg-gray-50/30 text-gray-600">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Hạn chót</p>
            <p className="text-sm font-bold">{formatDate(task.deadline)}</p>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-3">
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <LayoutList size={14} className="text-blue-500" /> Mô tả công việc
          </h4>
          <div className="text-sm text-gray-600 leading-relaxed bg-white border border-gray-100 p-5 rounded-3xl shadow-sm">
            {task.description || "Không có nội dung mô tả cụ thể."}
          </div>
        </div>

        {/* Subtasks */}
        <div className="space-y-3">
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <Subtitles size={14} className="text-blue-500" /> Công việc con
          </h4>
          {subtasks.length > 0 ? (
            <div className="space-y-2">
              {subtasks.map(sub => (
                <div key={sub.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className={`w-2 h-2 rounded-full ${sub.status === 'DONE' ? 'bg-green-500' : 'bg-gray-300'}`} />
                  <span className={`text-sm ${sub.status === 'DONE' ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {sub.title}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-6 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-100 text-[11px] font-bold text-gray-400">
              Chưa có công việc con nào
            </div>
          )}
        </div>

        {/* History */}
        <div className="space-y-4">
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <History size={14} className="text-blue-500" /> Lịch sử hoạt động
          </h4>
          <div className="space-y-4 pl-2 border-l-2 border-gray-50">
            {history.length > 0 ? history.map((item) => (
              <div key={item.id} className="relative pl-4">
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-blue-500 shadow-sm"></div>
                <p className="text-xs font-bold text-gray-700">
                  {item.action === 'CREATE' ? 'Công việc được tạo' : `Đổi trạng thái: ${item.oldStatus} → ${item.newStatus}`}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {new Date(item.changedAt).toLocaleString('vi-VN')}
                </p>
              </div>
            )) : (
              <p className="text-[11px] text-gray-400 italic">Chưa có lịch sử biến động.</p>
            )}
          </div>
        </div>
      </div>

      {/* Actions Footer */}
      <div className="p-6 border-t border-gray-100 bg-white flex gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
        <button
          onClick={onComplete}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-4 flex items-center justify-center gap-2 shadow-xl shadow-blue-100 transition-all font-bold text-sm active:scale-95 group"
        >
          <CheckCircle size={18} />
          {task.status === 'DONE' ? 'Đã hoàn thành' : 'Chuyển bước tiếp'}
        </button>

        <button
          onClick={() => onDelete(task.id)}
          className="w-16 h-14 bg-red-50 hover:bg-red-500 hover:text-white text-red-500 rounded-2xl flex items-center justify-center transition-all active:scale-95 border border-red-100 group"
        >
          <Trash2 size={20} />
        </button>
      </div>

    </div>
  );
};

export default TaskDetailPanel;