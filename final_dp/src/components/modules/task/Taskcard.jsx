import React from "react";
import { Clock, CheckCircle, MoreVertical } from 'lucide-react';

const Taskcard = ({ task, onClick, categories }) => { // 1. Nhận thêm props categories
  const PRIORITY_MAP = {
    HIGH: { bg: "bg-red-50", text: "text-red-600", border: "border-red-100", dot: "bg-red-500" },
    MEDIUM: { bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100", dot: "bg-amber-500" },
    LOW: { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100", dot: "bg-emerald-500" }
  };

  const currentStyle = PRIORITY_MAP[task.priority] || PRIORITY_MAP.LOW;

  // 2. Tìm thông tin Category dựa trên ID trong task
  const categoryInfo = categories?.find(c => String(c.id) === String(task.categoryId)) || { 
    name: "General", 
    color: "bg-gray-400" 
  };

  // Logic Progress Bar
  const getProgressWidth = () => {
    switch(task.status) {
      case 'DONE': return '100%';
      case 'IN_PROGRESS': return '50%';
      default: return '10%';
    }
  };

  const getStatusColor = () => {
    switch(task.status) {
      case 'DONE': return 'bg-green-500';
      case 'IN_PROGRESS': return 'bg-blue-500';
      default: return 'bg-gray-300';
    }
  };

  return (
    <div onClick={() => onClick(task)} className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col h-full">
      <div className={`absolute left-0 top-0 h-full w-1 ${currentStyle.dot}`}></div>

      <div className="flex justify-between items-center mb-3">
        {/* 3. Hiển thị Tên và Màu sắc động của Category */}
        <span className={`text-[10px] font-bold uppercase tracking-wider text-white ${categoryInfo.color} px-2 py-1 rounded-md shadow-sm`}>
          {categoryInfo.name}
        </span>
        <button className="text-gray-300 hover:text-gray-600 transition-colors">
          <MoreVertical size={16} />
        </button>
      </div>

      <h3 className="font-bold text-gray-800 leading-tight mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
        {task.title}
      </h3>

      {/* Progress Section */}
      <div className="mb-5 space-y-2">
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-gray-400">
            <span>{task.status === 'IN_PROGRESS' ? 'DOING' : task.status}</span>
            <span>{getProgressWidth()}</span>
        </div>
        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <div 
            className={`h-full ${getStatusColor()} transition-all duration-500 ease-out`}
            style={{ width: getProgressWidth() }}
          ></div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
        <div className="flex items-center gap-1 text-[11px] font-medium text-gray-400">
          <Clock size={12} />
          <span>{task.deadline ? new Date(task.deadline).toLocaleDateString('vi-VN') : 'No date'}</span>
        </div>
        
        {task.status === 'DONE' && (
          <CheckCircle size={14} className="text-green-500" />
        )}
      </div>
    </div>
  );
};

export default Taskcard;