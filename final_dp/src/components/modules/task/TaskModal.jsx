import React, { useState, useEffect } from 'react';
import { X, Type, AlignLeft, Calendar, Flag, FolderOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';

const TaskModal = ({ isOpen, onClose, onAdd, onUpdate, editTask, categories }) => {
  const [task, setTask] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    categoryId: '',
    deadline: '',
    status: 'TODO',
  });

  useEffect(() => {
    if (editTask && isOpen) {
      setTask(editTask);
    } else if (!editTask && isOpen) {
      setTask({ title: '', description: '', priority: 'MEDIUM', categoryId: '', deadline: '', status: 'TODO' });
    }
  }, [editTask, isOpen]);

  const handleSubmit = () => {
    if (!task.title.trim()) {
      toast.error('Vui lòng nhập tiêu đề công việc');
      return;
    }
    if (task.deadline) {
        const selectedDate = new Date(task.deadline).setHours(0, 0, 0, 0);
        const today = new Date().setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            toast.error('Hạn chót không được nhỏ hơn ngày hiện tại');
            return;
        }
    }

    const submitData = {
      ...task,
      title: task.title.trim(),
      description: task.description.trim(),
      categoryId: task.categoryId || null,
      deadline: task.deadline || null,
    };
    
    if (editTask) {
      onUpdate(editTask.id, submitData); // Gọi hàm cập nhật
    } else {
      onAdd(submitData); // Gọi hàm thêm mới
    }
    onClose();
  };

  const today = new Date().toISOString().split('T')[0];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[var(--bg-surface)] rounded-3xl w-[500px] shadow-2xl border border-[var(--border-base)] overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-8 py-6 border-b border-[var(--border-dim)] flex justify-between items-center bg-[var(--bg-surface)]">
          <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight flex items-center gap-3">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            {editTask ? "Chỉnh sửa công việc" : "Tạo công việc mới"}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-400 hover:rotate-90">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] ml-1">Tiêu đề công việc</label>
            <input 
              autoFocus
              className="w-full bg-[var(--bg-input)] border-2 border-transparent rounded-2xl p-4 focus:bg-[var(--bg-surface)] focus:border-blue-500 outline-none transition-all font-bold text-[var(--text-primary)]"
              type="text" 
              placeholder="Bạn cần làm gì?"
              value={task.title}
              onChange={(e) => setTask({...task, title: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] ml-1">Mô tả chi tiết</label>
            <textarea 
              rows="3"
              className="w-full bg-[var(--bg-input)] border-2 border-transparent rounded-2xl p-4 focus:bg-[var(--bg-surface)] focus:border-blue-500 outline-none transition-all text-sm text-[var(--text-secondary)]"
              placeholder="Ghi chú thêm..."
              value={task.description}
              onChange={(e) => setTask({...task, description: e.target.value})}
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Danh mục</label>
              <select 
                className="w-full bg-[var(--bg-input)] border-2 border-transparent rounded-2xl p-4 text-sm font-bold text-[var(--text-primary)] outline-none focus:border-blue-500 appearance-none cursor-pointer"
                value={task.categoryId || ''}
                onChange={(e) => setTask({...task, categoryId: e.target.value || null})}
              >
                <option value="" className="dark:bg-slate-800">Phân loại...</option>
                {categories?.map(cat => (
                  <option key={cat.id} value={cat.id} className="dark:bg-slate-800">{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] ml-1">Hạn chót</label>
              <input 
                className="w-full bg-[var(--bg-input)] border-2 border-transparent rounded-2xl p-4 text-sm font-bold text-[var(--text-primary)] outline-none focus:border-blue-500 cursor-pointer"
                type="date"
                value={task.deadline}
                min={today}
                onChange={(e) => setTask({...task, deadline: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] ml-1">Mức độ quan trọng</label>
            <div className="flex bg-[var(--bg-input)] p-1.5 rounded-2xl border border-[var(--border-base)]">
              {['LOW', 'MEDIUM', 'HIGH'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTask({...task, priority: p})}
                  className={`flex-1 py-2.5 text-[10px] font-black rounded-xl transition-all ${
                    task.priority === p 
                    ? 'bg-[var(--bg-surface)] shadow-md text-blue-600 dark:text-blue-400' 
                    : 'text-gray-400 hover:text-[var(--text-primary)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-8 bg-[var(--bg-input)] flex gap-3">
          <button onClick={onClose} className="flex-1 py-4 text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
            Đóng
          </button>
          <button 
            onClick={handleSubmit}
            className="flex-[2] bg-blue-600 text-white text-sm font-black rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-100 dark:shadow-none transition-all active:scale-95 uppercase tracking-widest"
          >
            {editTask ? "Lưu thay đổi" : "Tạo công việc"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;