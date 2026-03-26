import React, { useState } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2, X, Calendar as CalendarIcon, AlertCircle } from "lucide-react";

const CalendarView = ({ tasks, onTaskClick, categories }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDateTasks, setSelectedDateTasks] = useState(null); 
    const MAX_VISIBLE_TASKS = 1; 

    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const getTasksForDate = (day) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return tasks.filter(t => t.deadline === dateStr);
    };

    // Logic kiểm tra quá hạn để phân biệt task
    const isOverdue = (task) => {
        if (!task.deadline || task.status === 'DONE') return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(task.deadline) < today;
    };

    const days = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let i = 1; i <= totalDays; i++) days.push(i);

    return (
        /* SỬA 1: Thay h-full bằng min-h-full và bỏ overflow-hidden để lịch có thể giãn theo nội dung */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col min-h-full relative mb-10">
            {/* Header Lịch - Giữ nguyên style font-black của bạn */}
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">
                    {currentDate.toLocaleString('default', { month: 'long' })} {year}
                </h2>
                <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-100 transition-all text-gray-400">
                        <ChevronLeft size={20} />
                    </button>
                    <button onClick={nextMonth} className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-100 transition-all text-gray-400">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Lưới Lịch */}
            <div className="flex-1">
                <div className="grid grid-cols-7 border-b border-gray-50 bg-white">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                        <div key={d} className="py-3 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest">{d}</div>
                    ))}
                </div>

                {/* SỬA 2: Đổi auto-rows thành min-rows để ô ngày linh hoạt hơn */}
                <div className="grid grid-cols-7 auto-rows-min md:auto-rows-[140px]">
                    {days.map((day, idx) => {
                        const dateTasks = day ? getTasksForDate(day) : [];
                        const isToday = day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();

                        return (
                            <div key={idx} className={`border-r border-b border-gray-50 p-2 min-h-[100px] transition-colors ${day ? 'hover:bg-blue-50/10' : 'bg-gray-50/30'}`}>
                                {day && (
                                    <>
                                        <div className="flex justify-between items-start mb-1">
                                            <span className={`inline-flex items-center justify-center w-7 h-7 text-xs font-bold rounded-lg ${isToday ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-400'}`}>
                                                {day}
                                            </span>
                                        </div>
                                        
                                        <div className="space-y-1">
                                            {dateTasks.slice(0, MAX_VISIBLE_TASKS).map(t => {
                                                const cat = categories?.find(c => String(c.id) === String(t.categoryId)) || { color: 'bg-gray-400' };
                                                const overdue = isOverdue(t); // Kiểm tra quá hạn

                                                return (
                                                    <div 
                                                        key={t.id} 
                                                        onClick={() => onTaskClick(t)} 
                                                        /* SỬA 3: Phân biệt task quá hạn bằng viền đỏ và icon */
                                                        className={`flex items-center gap-1.5 p-1.5 rounded-lg border shadow-sm cursor-pointer transition-all ${
                                                            overdue ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100 hover:border-blue-200'
                                                        }`}
                                                    >
                                                        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${overdue ? 'bg-red-500 shadow-[0_0_5px_red]' : cat.color}`}></div>
                                                        <span className={`text-[9px] font-bold truncate ${overdue ? 'text-red-700' : 'text-gray-600'}`}>
                                                            {overdue}{t.title}
                                                        </span>
                                                    </div>
                                                );
                                            })}

                                            {dateTasks.length > MAX_VISIBLE_TASKS && (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setSelectedDateTasks({ day, tasks: dateTasks }); }}
                                                    className="w-full text-center py-1.5 text-[9px] font-black text-blue-500 bg-blue-50/50 rounded-lg border border-dashed border-blue-100 hover:bg-blue-100 transition-colors"
                                                >
                                                    + {dateTasks.length - MAX_VISIBLE_TASKS} more
                                                </button>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Modal Chi Tiết - Giữ nguyên UI của bạn nhưng thêm phân biệt quá hạn */}
            {selectedDateTasks && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-gray-900/20 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-sm rounded-[32px] shadow-2xl border border-gray-50 overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-100">
                                    <CalendarIcon size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Danh sách task</p>
                                    <h3 className="text-sm font-bold text-gray-800">Ngày {selectedDateTasks.day} tháng {month + 1}</h3>
                                </div>
                            </div>
                            <button onClick={() => setSelectedDateTasks(null)} className="p-2 hover:bg-white rounded-xl text-gray-400 hover:text-gray-800 transition-all">
                                <X size={18} />
                            </button>
                        </div>
                        
                        <div className="p-4 max-h-[300px] overflow-y-auto space-y-2">
                            {selectedDateTasks.tasks.map(t => {
                                const cat = categories?.find(c => String(c.id) === String(t.categoryId)) || { color: 'bg-gray-400' };
                                const overdue = isOverdue(t);
                                return (
                                    <div 
                                        key={t.id} 
                                        onClick={() => { onTaskClick(t); setSelectedDateTasks(null); }}
                                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer group ${
                                            overdue ? 'bg-red-50 border-red-100' : 'bg-gray-50/50 border-transparent hover:border-blue-100 hover:bg-white'
                                        }`}
                                    >
                                        <div className={`w-2 h-2 rounded-full ${overdue ? 'bg-red-500' : cat.color}`}></div>
                                        <div className="flex-1">
                                            <p className={`text-xs font-bold ${t.status === 'DONE' ? 'line-through opacity-40' : 'text-gray-700'}`}>
                                                {t.title}
                                            </p>
                                            {overdue && <p className="text-[9px] text-red-500 font-black mt-0.5 flex items-center gap-1"><AlertCircle size={10}/> QUÁ HẠN</p>}
                                        </div>
                                        {t.status === 'DONE' && <CheckCircle2 size={14} className="text-green-500" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarView;