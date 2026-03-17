import React from "react";
import { Clock, CheckCircle, Tag, MoreVertical } from 'lucide-react';

const Taskcard = ({ task, onClick }) => {
  const PRIORITY_MAP = {
    HIGH: { bg: "bg-red-50", text: "text-red-600", border: "border-red-100", dot: "bg-red-500" },
    MEDIUM: { bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100", dot: "bg-amber-500" },
    LOW: { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100", dot: "bg-emerald-500" }
  };

  const currentStyle = PRIORITY_MAP[task.priority] || PRIORITY_MAP.LOW;

  return (
    <div onClick={() => onClick(task)} className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer relative overflow-hidden">
      {/* Thanh màu chỉ thị trạng thái Priority ở cạnh trái */}
      <div className={`absolute left-0 top-0 h-full w-1 ${currentStyle.dot}`}></div>

      {/* Header: Category & Action */}
      <div className="flex justify-between items-center mb-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500 bg-blue-50 px-2 py-0.5 rounded">
          {task.category || "General"}
        </span>
        <button className="text-gray-300 hover:text-gray-600 transition-colors">
          <MoreVertical size={16} />
        </button>
      </div>

      {/* Title */}
      <h3 className="font-bold text-gray-800 leading-tight mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
        {task.title}
      </h3>

      {/* Tags Section (Quan hệ Many-to-Many từ DB) */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {task.tags?.map((tag, index) => (
          <span key={index} className="flex items-center gap-1 text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md border border-gray-200">
            <Tag size={10} /> {tag}
          </span>
        ))}
      </div>

      {/* Footer: Status Badge & Deadline */}
      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
        <div className={`flex items-center gap-1 text-[11px] font-medium ${task.status === 'OVERDUE' ? 'text-red-500' : 'text-gray-400'}`}>
          <Clock size={12} />
          <span>{task.deadline}</span>
        </div>

        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border ${currentStyle.bg} ${currentStyle.text} ${currentStyle.border}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${currentStyle.dot}`}></div>
          {task.priority}
        </div>
      </div>
    </div>
  );
};

export default Taskcard;