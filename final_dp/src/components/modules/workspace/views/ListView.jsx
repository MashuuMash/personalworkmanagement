import React, { useState, useEffect } from "react";
import { Clock, Tag, CheckCircle2, Circle, BarChart3, RotateCcw } from 'lucide-react';

const ListView = ({ tasks, onTaskClick, categories, refreshTrigger, onRestore }) => {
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
        }, [taskId, status, refreshTrigger]);

        const percent = info.total === 0 ? (status === 'DONE' ? 100 : 0) : Math.round((info.done / info.total) * 100);

        return (
            <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden w-20 md:w-24">
                    <div 
                        className={`h-full transition-all duration-500 ${percent === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${percent}%` }}
                    />
                </div>
                <span className="text-[10px] font-bold text-gray-400 w-6">{percent}%</span>
            </div>
        );
    };

    return (
        <div className="w-full overflow-x-auto rounded-2xl border border-gray-100 bg-white transition-all shadow-sm">
            <div className="min-w-175 md:min-w-full flex flex-col">
                
                <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 border-b border-gray-100 text-[10px] font-black uppercase tracking-widest text-gray-400">
                    <div className="col-span-6 md:col-span-5">Tiêu đề công việc</div>
                    <div className="hidden md:block md:col-span-2 text-center">Danh mục</div>
                    <div className="col-span-3 md:col-span-2 text-center">Tiến độ</div>
                    <div className="hidden lg:block lg:col-span-1 text-center">Ưu tiên</div>
                    <div className="col-span-3 md:col-span-2 text-right">Hạn chót</div>
                    <div className="hidden md:block md:col-span-1"></div> 
                </div>

                <div className="divide-y divide-gray-50">
                    {tasks.map(task => {
                        const cat = categories.find(c => String(c.id) === String(task.categoryId)) || { name: 'None', color: 'bg-gray-400' };
                        return (
                            <div 
                                key={task.id}
                                onClick={() => onTaskClick(task)}
                                className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50/80 transition-all cursor-pointer group"
                            >
                                <div className="col-span-6 md:col-span-5 flex items-center gap-3 min-w-0">
                                    {task.status === 'DONE' ? <CheckCircle2 size={18} className="text-green-500 shrink-0" /> : <Circle size={18} className="text-gray-300 shrink-0" />}
                                    <span className={`text-sm font-bold truncate ${task.status === 'DONE' ? 'line-through opacity-40' : 'text-gray-700'}`}>
                                        {task.title}
                                    </span>
                                </div>

                                <div className="hidden md:flex md:col-span-2 justify-center">
                                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold text-white ${cat.color} truncate`}>
                                        {cat.name}
                                    </span>
                                </div>

                                <div className="col-span-3 md:col-span-2 flex justify-center">
                                    <TaskProgress taskId={task.id} status={task.status} />
                                </div>

                                <div className="hidden lg:flex lg:col-span-1 justify-center">
                                    <span className={`text-[10px] font-black ${task.priority === 'HIGH' ? 'text-red-500' : 'text-gray-400'}`}>
                                        {task.priority}
                                    </span>
                                </div>


                                <div className="col-span-3 md:col-span-2 text-right text-[11px] text-gray-400 font-bold flex items-center justify-end gap-1">
                                    <Clock size={12} className="hidden sm:block" />
                                    {task.deadline ? new Date(task.deadline).toLocaleDateString('vi-VN') : '---'}
                                </div>

                                <div className="hidden md:flex md:col-span-1 justify-center">
                                    {task.status === 'DONE' && (
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRestore(task.id);
                                            }}
                                            className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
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
        </div>
    );
};

export default ListView;