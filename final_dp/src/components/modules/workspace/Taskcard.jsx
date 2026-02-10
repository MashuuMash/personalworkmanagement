import React from "react";
import {Clock, CheckCircle} from 'lucide-react';

const Taskcard = ({task}) =>{
    const getPriorityColor = (priority) => {
        switch(priority){
            case 'HIGH': return 'bg-red-100 text-white-600';
            case 'MEDIUM': return 'bg-yellow-100 text-white-600';
            case 'LOW': return 'bg-blue-100 text-white-600';
            default: return 'bg-gray-100 text-gray-600';
        }
    }
    return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all cursor-pointer group">
      {/* 1. Header: Priority & Status */}
      <div className="flex justify-between items-start mb-3">
        <span className={`text-xs font-bold px-2 py-1 rounded-md ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </span>
        {/* Nút check tròn (Giả lập) */}
        <button className="text-gray-300 hover:text-green-500">
            <CheckCircle size={20} />
        </button>
      </div>

      {/* 2. Title */}
      <h3 className="font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
        {task.title}
      </h3>

      {/* 3. Footer: Deadline */}
      <div className="flex items-center text-gray-400 text-xs mt-4 pt-3 border-t border-gray-100">
        <Clock size={14} className="mr-1" />
        <span>{task.deadline}</span>
      </div>
    </div>
  );
};

export default Taskcard;