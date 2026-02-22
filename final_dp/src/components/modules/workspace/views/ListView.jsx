import React from "react";
import { Clock, Tag, ChevronRight, CheckCircle2, Circle } from 'lucide-react';

const ListView = ({ tasks }) => {
    // Tái sử dụng bảng màu Priority để đồng bộ UI
    const PRIORITY_COLORS = {
        HIGH: "text-red-500 bg-red-50 border-red-100",
        MEDIUM: "text-amber-500 bg-amber-50 border-amber-100",
        LOW: "text-emerald-500 bg-emerald-50 border-emerald-100"
    };

    return (
        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
            {/* Header của danh sách */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                <div className="col-span-6">Công việc</div>
                <div className="col-span-2">Danh mục</div>
                <div className="col-span-2">Ưu tiên</div>
                <div className="col-span-2 text-right">Hạn chót</div>
            </div>

            {/* Danh sách các Task */}
            <div className="divide-y divide-gray-50">
                {tasks.map((task) => (
                    <div key={task.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-blue-50/30 transition-colors group cursor-pointer">
                        {/* Title & Status */}
                        <div className="col-span-6 flex items-center gap-4">
                            <button className="text-gray-300 hover:text-blue-500 transition-colors">
                                {task.status === 'DONE' ? <CheckCircle2 size={20} className="text-blue-500" /> : <Circle size={20} />}
                            </button>
                            <div className="flex flex-col">
                                <span className={`text-sm font-semibold text-gray-700 ${task.status === 'DONE' ? 'line-through opacity-50' : ''}`}>
                                    {task.title}
                                </span>
                                <div className="flex gap-2 mt-1">
                                    {task.tags?.slice(0, 2).map((tag, i) => (
                                        <span key={i} className="text-[10px] text-gray-400 flex items-center gap-1">
                                            <Tag size={10} /> {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Category */}
                        <div className="col-span-2">
                            <span className="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-1 rounded-lg">
                                {task.category || "General"}
                            </span>
                        </div>

                        {/* Priority */}
                        <div className="col-span-2">
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md border ${PRIORITY_COLORS[task.priority]}`}>
                                {task.priority}
                            </span>
                        </div>

                        {/* Deadline */}
                        <div className="col-span-2 text-right">
                            <div className="flex items-center justify-end gap-1 text-xs text-gray-400 font-medium">
                                <Clock size={12} />
                                <span>{task.deadline}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ListView;