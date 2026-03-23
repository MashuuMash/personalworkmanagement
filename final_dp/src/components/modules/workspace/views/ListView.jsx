import React, { useState, useEffect } from "react";
import { Clock, Tag, CheckCircle2, Circle, BarChart3, RotateCcw } from 'lucide-react';

const ListView = ({ tasks, onTaskClick, categories, refreshTrigger, onRestore }) => {
    // Component con để xử lý Progress riêng cho từng dòng
    const TaskProgress = ({ taskId, status }) => {
        const [info, setInfo] = useState({ total: 0, done: 0 });

        useEffect(() => {
            fetch(`http://localhost:8080/api/tasks/${taskId}/subtasks`, { credentials: 'include' })
                .then(res => res.json())
                .then(data => {
                    setInfo({
                        total: data.length,
                        done: data.filter(s => s.status === 'DONE').length
                    });
                });
        }, [taskId, status, refreshTrigger]); // Tự reload khi trigger đổi

        const percent = info.total === 0 ? (status === 'DONE' ? 100 : 0) : Math.round((info.done / info.total) * 100);

        return (
            <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden w-24">
                    <div 
                        className={`h-full transition-all duration-500 ${percent === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${percent}%` }}
                    ></div>
                </div>
                <span className="text-[10px] font-bold text-gray-400 w-8">{percent}%</span>
            </div>
        );
    };

    const PRIORITY_COLORS = {
        HIGH: "text-red-500 bg-red-50 border-red-100",
        MEDIUM: "text-amber-500 bg-amber-50 border-amber-100",
        LOW: "text-emerald-500 bg-emerald-50 border-emerald-100"
    };

return (
        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm animate-in fade-in duration-500">
            {/* Header - Thêm 1 cột nhỏ hoặc để trống tiêu đề cho cột thao tác */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                <div className="col-span-4">Công việc</div> {/* Giảm col-span từ 5 xuống 4 */}
                <div className="col-span-2">Tiến độ</div>
                <div className="col-span-2">Danh mục</div>
                <div className="col-span-1">Ưu tiên</div>
                <div className="col-span-2 text-right">Hạn chót</div>
                <div className="col-span-1 text-center">Quay lại</div> {/* Cột mới */}
            </div>

            <div className="divide-y divide-gray-50">
                {tasks.map((task) => {
                    const categoryInfo = categories?.find(c => String(c.id) === String(task.categoryId)) || { name: "General", color: "bg-gray-400" };

                    return (
                        <div 
                            key={task.id} 
                            onClick={() => onTaskClick(task)}
                            className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-blue-50/30 transition-all group cursor-pointer"
                        >
                            {/* Title (col-span 4) */}
                            <div className="col-span-4 flex items-center gap-4">
                                <div className="text-gray-300">
                                    {task.status === 'DONE' ? <CheckCircle2 size={18} className="text-green-500" /> : <Circle size={18} />}
                                </div>
                                <span className={`text-sm font-semibold text-gray-700 truncate ${task.status === 'DONE' ? 'line-through opacity-40' : ''}`}>
                                    {task.title}
                                </span>
                            </div>

                            {/* Các cột Progress, Category, Priority, Deadline giữ nguyên col-span cũ */}
                            <div className="col-span-2"><TaskProgress taskId={task.id} status={task.status} /></div>
                            <div className="col-span-2"><span className={`text-[10px] font-bold text-white ${categoryInfo.color} px-2 py-1 rounded-lg shadow-sm`}>{categoryInfo.name}</span></div>
                            <div className="col-span-1"><span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span></div>
                            <div className="col-span-2 text-right text-[11px] text-gray-400 font-bold flex items-center justify-end gap-1">
                                <Clock size={12} />
                                {task.deadline ? new Date(task.deadline).toLocaleDateString('vi-VN') : '---'}
                            </div>

                            {/* CỘT THAO TÁC MỚI (col-span 1) */}
                            <div className="col-span-1 flex justify-center">
                                {task.status === 'DONE' && (
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation(); // Ngăn mở Detail Panel
                                            onRestore(task.id);
                                        }}
                                        className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm shadow-blue-100"
                                        title="Khôi phục trạng thái"
                                    >
                                        <RotateCcw size={14} />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ListView;