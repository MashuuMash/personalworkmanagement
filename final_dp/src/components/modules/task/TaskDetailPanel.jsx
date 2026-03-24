import React, { useState, useEffect, useRef } from "react";
import {
  X, Trash2, CheckCircle, Clock, Tag,
  History, CalendarDays, AlignLeft, Layout,
  Target, LayoutList, Flag, Subtitles, Edit3, Plus, ChevronRight
} from "lucide-react";

// Thêm onComplete và onDelete vào props
const TaskDetailPanel = ({ task, onClose, onComplete, onDelete, onEdit, refreshTrigger, onRefreshWorkspace, categories }) => {
  const [history, setHistory] = useState([]);
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const panelRef = useRef(null);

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
  const fetchHistory = async () => {
    if (!task?.id) return;
    try {
      const res = await fetch(`http://localhost:8080/api/tasks/${task.id}/history`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Lỗi cập nhật timeline:", err);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtaskTitle.trim() || !task?.id) return;

    // Chuẩn bị dữ liệu cho Task con (parentId trỏ về ID của Task cha)
    const subtaskData = {
      title: newSubtaskTitle.trim(),
      parentId: task.id, // ID của Task cha
      status: 'TODO',
      priority: 'MEDIUM',
      categoryId: task.categoryId, // Kế thừa danh mục từ cha
      userId: task.userId // Kế thừa người sở hữu từ cha
    };

    try {
      const res = await fetch(`http://localhost:8080/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subtaskData),
        credentials: 'include'
      });
      if (res.ok) {
        const newSub = await res.json();
        setSubtasks(prev => [...prev, newSub]); // Cập nhật danh sách hiển thị
        setNewSubtaskTitle(""); // Xóa ô nhập liệu
        setIsAddingSubtask(false); // Đóng ô nhập liệu
        fetchHistory();
        if (onRefreshWorkspace) onRefreshWorkspace();
      } else {
        const errorData = await res.json();
        alert(`Lỗi: ${errorData.message || 'Không thể tạo subtask'}`);
      }
    } catch (err) {
      console.error("Lỗi thêm subtask:", err);
    }
  };

  // Hàm 2: Check/Uncheck Subtask (Toggle Status)
  const handleToggleSubtask = async (sub) => {
    const newStatus = sub.status === 'DONE' ? 'TODO' : 'DONE';

    try {
      const res = await fetch(`http://localhost:8080/api/tasks/${sub.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...sub, status: newStatus }), // Ép trạng thái mới
        credentials: 'include'
      });

      if (res.ok) {
        const updatedSub = await res.json();
        const newSubtasks = subtasks.map(s => s.id === sub.id ? updatedSub : s);
        setSubtasks(newSubtasks);
        fetchHistory(); // Cập nhật timeline ngay
        if (onRefreshWorkspace) onRefreshWorkspace();

        // Kiểm tra để hoàn thành cha
        if (newStatus === 'DONE') {
          const allDone = newSubtasks.every(s => s.status === 'DONE');
          if (allDone && newSubtasks.length > 0 && task.status !== 'DONE') {
            onComplete();
          }
        }
      }
    } catch (err) { console.error(err); }
  };

  // Hàm 3: Xóa Subtask
  const handleDeleteSubtask = async (subId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa công việc con này?")) return;
    try {
      const res = await fetch(`http://localhost:8080/api/tasks/${subId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        setSubtasks(prev => prev.filter(s => s.id !== subId)); // Cập nhật danh sách hiển thị
        fetchHistory();
        if (onRefreshWorkspace) onRefreshWorkspace();
      }
    } catch (err) {
      console.error("Lỗi xóa subtask:", err);
    }
  };

  const fetchSubtasks = async () => {
    if (!task?.id) return;
    try {
      const res = await fetch(`http://localhost:8080/api/tasks/${task.id}/subtasks`, { credentials: 'include' });
      const data = await res.json();
      setSubtasks(data);
    } catch (err) {
      console.error("Lỗi lấy subtasks:", err);
    }
  };

  useEffect(() => {
    if (task?.id) {
      fetchSubtasks(); // Hàm fetch subtasks của bạn
      fetchHistory();  // Hàm fetch history của bạn
    }
  }, [task?.id, refreshTrigger]);

  useEffect(() => {
        const handleClickOutside = (event) => {
            // Nếu bấm ra ngoài vùng panelRef và task đang mở thì đóng
            if (task && panelRef.current && !panelRef.current.contains(event.target)) {
                onClose();
            }
        };

        // Đăng ký sự kiện
        document.addEventListener("mousedown", handleClickOutside);
        
        // SỬA TẠI ĐÂY: Dùng removeEventListener thay vì remove
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [task, onClose]);

  if (!task) return null;

  return (
    <div ref={panelRef} className="fixed right-0 top-0 w-[420px] h-full bg-white border-l border-gray-200 shadow-2xl z-[100] flex flex-col animate-in slide-in-from-right duration-300">

      {/* Header */}
      <div className="p-6 border-b border-gray-50 flex justify-between items-start bg-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target size={14} className="text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Task Information</span>
          </div>
          <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">Chi tiết công việc</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(task)}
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
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">

        {/* Title & Status */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold uppercase border border-blue-100">
              {categories?.find(c => String(c.id) === String(task.categoryId))?.name || "General"}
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

        {/* Subtasks Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center mb-1">
            <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Subtitles size={14} className="text-blue-500" /> CÔNG VIỆC CON
            </h4>
            <button
              onClick={() => setIsAddingSubtask(!isAddingSubtask)}
              className={`p-1 hover:bg-blue-50 rounded-lg transition-all ${isAddingSubtask ? 'rotate-45 text-red-500' : 'text-blue-600'}`}
            >
              <Plus size={16} />
            </button>
          </div>

          {isAddingSubtask && (
            <div className="flex gap-2 mb-4 animate-in slide-in-from-top-2">
              <input
                className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Tên công việc con..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                autoFocus
              />
              <button onClick={handleAddSubtask} className="bg-blue-600 text-white px-4 rounded-xl text-xs font-bold active:scale-95">
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {subtasks.length > 0 ? (
            <div className="space-y-3">
              {subtasks.map(sub => {
                const isDone = sub.status === 'DONE';
                return (
                  <div key={sub.id} className="group bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm hover:border-gray-200 transition-all">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleSubtask(sub)}
                        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${isDone ? 'bg-blue-600 border-blue-600' : 'border-gray-200'}`}
                      >
                        {isDone && <CheckCircle size={14} className="text-white" />}
                      </button>
                      <span className={`text-sm font-medium transition-colors ${isDone ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                        {sub.title}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteSubtask(sub.id)}
                      className="p-1 text-gray-300 hover:text-red-500 rounded-lg transition-colors group-hover:opacity-100 opacity-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-100 text-[11px] font-bold text-gray-400">
              Chưa có công việc con nào.
            </div>
          )}
        </div>

        {/* History Timeline */}
        <div className="space-y-4 pb-10">
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <History size={14} className="text-blue-500" /> Lịch sử hoạt động
          </h4>

          <div className="relative pl-2 border-l-2 border-gray-50 space-y-6">
            {history.length > 0 ? history.map((h) => {
              const isSubtaskAction = h.action.includes('SUBTASK');

              return (
                <div key={h.id} className="relative pl-6">
                  <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-4 border-white shadow-sm transition-colors ${isSubtaskAction ? 'bg-purple-500' : 'bg-blue-500'
                    }`}></div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:border-blue-100 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${isSubtaskAction ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'
                        }`}>
                        {h.action.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {new Date(h.changedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-bold text-gray-800 leading-tight">
                        {(() => {
                          switch (h.action) {
                            case 'SUBTASK_DONE': return `Hoàn thành công việc con: ${h.description}`;
                            case 'SUBTASK_UPDATE': return `Đang thực hiện công việc con: ${h.description}`;
                            case 'ADD_SUBTASK': return `Đã thêm công việc con: ${h.description}`;
                            case 'DELETE_SUBTASK': return `Đã xóa công việc con: ${h.description}`;
                            case 'UPDATE_STATUS': return `Tiến độ: ${h.oldStatus} chuyển sang ${h.newStatus}`;
                            case 'CREATE_TASK': return `Khởi tạo công việc chính`;
                            case 'UPDATE_INFO': return `Cập nhật thông tin chi tiết`;
                            default: return h.description;
                          }
                        })()}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {new Date(h.changedAt).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="text-center py-4 text-gray-400 text-[11px] font-medium italic">
                Chưa có dữ liệu lịch sử.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions Footer */}
      <div className="p-6 border-t border-gray-100 bg-white flex gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
        <button
          onClick={onComplete}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-4 flex items-center justify-center gap-2 shadow-xl shadow-blue-100 transition-all font-bold text-sm active:scale-95"
        >
          <CheckCircle size={18} />
          {task.status === 'DONE' ? 'Đã hoàn thành' : 'Chuyển bước tiếp'}
        </button>

        <button
          onClick={() => onDelete(task.id)}
          className="w-16 h-14 bg-red-50 hover:bg-red-500 hover:text-white text-red-500 rounded-2xl flex items-center justify-center transition-all active:scale-95 border border-red-100"
        >
          <Trash2 size={20} />
        </button>
      </div>

    </div>
  );
};

export default TaskDetailPanel;