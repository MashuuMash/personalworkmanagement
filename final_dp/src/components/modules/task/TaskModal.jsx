import React, { useState } from 'react';
import { X, Type, AlignLeft, Calendar, Flag, Tag as TagIcon, FolderOpen } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, onAdd }) => {
  // Khởi tạo state khớp với cấu trúc bảng Tasks trong DB
  const [task, setTask] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    category_id: '', // Sẽ liên kết với bảng Categories
    deadline: '',
    status: 'TODO', // Mặc định theo State Pattern
    tags: []
  });

  const [tagInput, setTagInput] = useState('');

  if (!isOpen) return null;

  // Giả lập danh sách categories từ Sidebar/DB để người dùng chọn
  const categories = [
    { id: 1, name: "Học tập" },
    { id: 2, name: "Dự án" },
    { id: 3, name: "Cá nhân" }
  ];

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!task.tags.includes(tagInput.trim())) {
        setTask({ ...task, tags: [...task.tags, tagInput.trim()] });
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTask({ ...task, tags: task.tags.filter(t => t !== tagToRemove) });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[9999] pointer-events-none">
      <div className="bg-white rounded-xl p-6 w-[450px] shadow-2xl pointer-events-auto border border-gray-100">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
            Tạo Công Việc Mới
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-400">
            <X size={20} />
          </button>
        </div>

        {/* Body - Thêm cuộn nếu nội dung quá dài */}
        <div className="p-6 overflow-y-auto space-y-5">
          
          {/* Tên công việc */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
              <Type size={16} className="text-blue-500" /> Tiêu đề
            </label>
            <input 
              autoFocus
              className="w-full border-2 border-gray-100 rounded-xl p-3 focus:border-blue-500 focus:ring-0 outline-none transition-all placeholder:text-gray-300 text-gray-700 font-medium"
              type="text" 
              placeholder="Ví dụ: Thiết kế Database cho đồ án..."
              value={task.title}
              onChange={(e) => setTask({...task, title: e.target.value})}
            />
          </div>

          {/* Mô tả chi tiết (Mới bổ sung theo Đặc tả) */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
              <AlignLeft size={16} className="text-blue-500" /> Mô tả chi tiết
            </label>
            <textarea 
              rows="3"
              className="w-full border-2 border-gray-100 rounded-xl p-3 focus:border-blue-500 focus:ring-0 outline-none transition-all placeholder:text-gray-300 text-sm"
              placeholder="Nhập ghi chú hoặc các bước thực hiện..."
              value={task.description}
              onChange={(e) => setTask({...task, description: e.target.value})}
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Danh mục (Mới bổ sung theo Quan hệ DB) */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <FolderOpen size={16} className="text-blue-500" /> Danh mục
              </label>
              <select 
                className="w-full border-2 border-gray-100 rounded-xl p-3 bg-white text-sm outline-none focus:border-blue-500 cursor-pointer"
                value={task.category_id}
                onChange={(e) => setTask({...task, category_id: e.target.value})}
              >
                <option value="">Chọn danh mục</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Hạn chót */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <Calendar size={16} className="text-blue-500" /> Hạn chót
              </label>
              <input 
                className="w-full border-2 border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-blue-500 cursor-pointer"
                type="date"
                onChange={(e) => setTask({...task, deadline: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             {/* Độ ưu tiên */}
             <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <Flag size={16} className="text-blue-500" /> Độ ưu tiên
              </label>
              <div className="flex bg-gray-100 p-1 rounded-xl">
                {['LOW', 'MEDIUM', 'HIGH'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setTask({...task, priority: p})}
                    className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${
                      task.priority === p 
                      ? 'bg-white shadow-sm text-blue-600 scale-105' 
                      : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags (Mới bổ sung - Many to Many) */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <TagIcon size={16} className="text-blue-500" /> Nhãn (Tags)
              </label>
              <input 
                className="w-full border-2 border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-blue-500"
                type="text" 
                placeholder="Nhấn Enter để thêm..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
              />
              <div className="flex flex-wrap gap-1 mt-2">
                {task.tags.map(tag => (
                  <span key={tag} className="bg-blue-50 text-blue-600 px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
                    {tag}
                    <X size={10} className="cursor-pointer" onClick={() => removeTag(tag)} />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end space-x-3">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-200 rounded-xl transition-colors"
          >
            Hủy bỏ
          </button>
          <button 
            onClick={() => {
                if (!task.title) return;
                onAdd(task);
                // Reset form
                setTask({title: '', description: '', priority: 'MEDIUM', category_id: '', deadline: '', status: 'TODO', tags: []});
            }}
            className="px-8 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95"
          >
            Tạo Task
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;