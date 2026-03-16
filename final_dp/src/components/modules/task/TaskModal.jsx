import React, { useState } from 'react';

const TaskModal = ({ isOpen, onClose, onAdd }) => {
  const [task, setTask] = useState({
    title: '',
    priority: 'MEDIUM',
    category: 'Design',
    deadline: '',
    status: 'TODO'
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-[9999] transition-all">
      <div className="bg-white rounded-xl p-6 w-[450px] shadow-2xl">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Tạo Task Mới</h2>
        
        <div className="space-y-4">
          {/* Input Tiêu đề */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Tiêu đề</label>
            <input 
              className="w-full border rounded-lg p-2 mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
              type="text" 
              placeholder="Nhập tên công việc..."
              onChange={(e) => setTask({...task, title: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Độ ưu tiên */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Độ ưu tiên</label>
              <select 
                className="w-full border rounded-lg p-2 mt-1"
                onChange={(e) => setTask({...task, priority: e.target.value})}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            {/* Hạn chót */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Deadline</label>
              <input 
                className="w-full border rounded-lg p-2 mt-1"
                type="date"
                onChange={(e) => setTask({...task, deadline: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Nút hành động */}
        <div className="flex justify-end space-x-3 mt-6">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            Hủy
          </button>
          <button 
            onClick={() => onAdd(task)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Lưu Task
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;