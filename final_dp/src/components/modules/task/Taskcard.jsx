import React, { useState, useEffect } from "react";
import { Clock, CheckCircle, MoreVertical, RotateCcw } from 'lucide-react';

const Taskcard = ({ task, onClick, categories, refreshTrigger, onRestore }) => {
  const PRIORITY_MAP = {
    HIGH: { 
      bg: "bg-red-50 dark:bg-red-950/30", 
      text: "text-red-600 dark:text-red-400", 
      border: "border-red-100 dark:border-red-900/30", 
      dot: "bg-red-500" 
    },
    MEDIUM: { 
      bg: "bg-amber-50 dark:bg-amber-950/30", 
      text: "text-amber-600 dark:text-amber-400", 
      border: "border-amber-100 dark:border-amber-900/30", 
      dot: "bg-amber-500" 
    },
    LOW: { 
      bg: "bg-emerald-50 dark:bg-emerald-950/30", 
      text: "text-emerald-600 dark:text-emerald-400", 
      border: "border-emerald-100 dark:border-emerald-900/30", 
      dot: "bg-emerald-500" 
    }
  };

  const currentStyle = PRIORITY_MAP[task.priority] || PRIORITY_MAP.LOW;

  const categoryInfo = categories?.find(c => String(c.id) === String(task.categoryId)) || {
    name: "General",
    color: "bg-gray-400"
  };

  const getStatusColor = () => {
    if (progressPercent === 100) return 'bg-green-500';
    if (progressPercent > 0) return 'bg-blue-500';
    return 'bg-gray-300';
  };
  const [subtaskCount, setSubtaskCount] = useState({ total: 0, done: 0 });

  useEffect(() => {
    fetch(`http://localhost:8080/api/tasks/${task.id}/subtasks`, { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        setSubtaskCount({
          total: data.length,
          done: data.filter(s => s.status === 'DONE').length
        });
      });
  }, [task.id, task.status, refreshTrigger]);

  const calculateProgress = () => {
    if (subtaskCount.total === 0) return task.status === 'DONE' ? 100 : 0;
    return Math.round((subtaskCount.done / subtaskCount.total) * 100);
  };

  const progressPercent = calculateProgress();

  return (
    <div onClick={() => onClick(task)} className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col h-full">
      <div className={`absolute left-0 top-0 h-full w-1 ${currentStyle.dot}`}></div>

      <div className="flex justify-between items-center mb-3">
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

      <div className="mb-5 space-y-2">
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-gray-400">
          <span>{progressPercent === 100 ? 'COMPLETED' : 'PROGRESS'}</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${getStatusColor()} transition-all duration-500 ease-out`}
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
        <div className="flex items-center gap-1 text-[11px] font-medium text-gray-400">
          <Clock size={12} />
          <span>{task.deadline ? new Date(task.deadline).toLocaleDateString('vi-VN') : 'No date'}</span>
        </div>

        {task.status === 'DONE' && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRestore(task.id);
            }}
            className="absolute top-2 right-2 p-2 bg-white/80 backdrop-blur-sm text-blue-600 rounded-full shadow-md hover:bg-blue-600 hover:text-white transition-all"
          >
            <RotateCcw size={14} />
          </button>
        )}
      </div>
    </div>
  );
};

export default Taskcard;