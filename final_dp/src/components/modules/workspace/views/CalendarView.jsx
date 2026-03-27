// CalendarView.jsx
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

    const isOverdue = (task) => {
        if (!task.deadline || task.status === 'DONE') return false;
        const deadline = new Date(task.deadline);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return deadline < today;
    };

    return (
        // Loại bỏ h-full và overflow-hidden để không bị cắt mất phần dưới
        <div className="flex flex-col bg-white rounded-3xl border border-gray-300 shadow-sm overflow-hidden">
            
            {/* Header */}
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-300">
                <div className="flex flex-col">
                    <h2 className="text-xl md:text-2xl font-black text-gray-800 uppercase tracking-tighter">
                        Tháng {month + 1}
                    </h2>
                    <span className="text-[10px] font-black text-blue-500 tracking-[0.2em]">{year}</span>
                </div>
                <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-1.5 md:p-2 hover:bg-gray-100 rounded-xl transition-colors"><ChevronLeft size={20}/></button>
                    <button onClick={nextMonth} className="p-1.5 md:p-2 hover:bg-gray-100 rounded-xl transition-colors"><ChevronRight size={20}/></button>
                </div>
            </div>

            {/* Hàng Thứ: Bỏ nền xám */}
            <div className="grid grid-cols-7 border-b border-gray-50">
                {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(d => (
                    <div key={d} className="py-2 md:py-3 text-center text-[9px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest">{d}</div>
                ))}
            </div>

            {/* Grid Lịch: Xử lý Border thông minh */}
            <div className="grid grid-cols-7 ">
                {/* Ô trống đầu tháng: Chỉ kẻ viền phải và dưới nếu không phải ô cuối hàng */}
                {Array.from({ length: startDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="min-h-[100px] md:min-h-[120px] border-b border-r border-gray-50/50"></div>
                ))}

                {/* Các ngày trong tháng */}
                {Array.from({ length: totalDays }).map((_, i) => {
                    const day = i + 1;
                    const dayTasks = getTasksForDate(day);
                    // Kiểm tra xem ô có nằm ở cột cuối cùng bên phải không để bỏ border-r
                    const isLastColumn = (startDay + day) % 7 === 0;

                    return (
                        <div 
                            key={day}
                            onClick={() => dayTasks.length > 0 && setSelectedDateTasks({ day, tasks: dayTasks })}
                            // border-r chỉ hiện nếu không phải cột cuối, border-b giúp chia hàng
                            className={`group min-h-[100px] md:min-h-[120px] p-2 border-b border-gray-200/50 transition-all cursor-pointer relative ${!isLastColumn ? 'border-r' : ''} hover:bg-blue-50/30`}
                        >
                            <span className="text-[10px] md:text-xs font-black text-gray-300 group-hover:text-blue-500 transition-colors">
                                {String(day).padStart(2, '0')}
                            </span>
                            
                            <div className="mt-1 space-y-1">
                                <div className="hidden md:block">
                                    {dayTasks.slice(0, MAX_VISIBLE_TASKS).map(t => (
                                        <div key={t.id} className={`truncate text-[9px] p-1 rounded font-bold border border-opacity-20 ${isOverdue(t) ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                            {t.title}
                                        </div>
                                    ))}
                                    {dayTasks.length > MAX_VISIBLE_TASKS && (
                                        <p className="text-[8px] font-black text-gray-400 text-center">+{dayTasks.length - MAX_VISIBLE_TASKS}</p>
                                    )}
                                </div>
                                <div className="md:hidden flex justify-center">
                                    {dayTasks.length > 0 && (
                                        <div className={`w-1.5 h-1.5 rounded-full ${isOverdue(dayTasks[0]) ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Modal Popup giữ nguyên logic cũ */}
            {selectedDateTasks && (
                <div className="fixed inset-0 z-200 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                            <div>
                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Công việc ngày</p>
                                <h3 className="text-xl font-black text-gray-800 uppercase italic">
                                    {selectedDateTasks.day} Tháng {month + 1}, {year}
                                </h3>
                            </div>
                            <button onClick={() => setSelectedDateTasks(null)} className="p-2 hover:bg-white rounded-xl transition-all text-gray-400 hover:text-gray-600 shadow-sm"><X size={20}/></button>
                        </div>
                        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
                            {selectedDateTasks.tasks.map(t => {
                                const cat = categories.find(c => String(c.id) === String(t.categoryId)) || { color: 'bg-gray-400', name: 'None' };
                                const overdue = isOverdue(t);
                                return (
                                    <div 
                                        key={t.id}
                                        onClick={() => { onTaskClick(t); setSelectedDateTasks(null); }}
                                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer group ${overdue ? 'bg-red-50 border-red-100' : 'bg-gray-50/50 border-transparent hover:border-blue-100 hover:bg-white'}`}
                                    >
                                        <div className={`w-2 h-2 rounded-full shrink-0 ${overdue ? 'bg-red-500' : cat.color}`}></div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-xs font-bold truncate ${t.status === 'DONE' ? 'line-through opacity-40' : 'text-gray-700'}`}>{t.title}</p>
                                            {overdue && <p className="text-[9px] text-red-500 font-black mt-0.5 flex items-center gap-1"><AlertCircle size={10}/> QUÁ HẠN</p>}
                                        </div>
                                        {t.status === 'DONE' && <CheckCircle2 size={14} className="text-green-500 shrink-0" />}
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