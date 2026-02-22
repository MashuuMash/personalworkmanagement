import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

const CalendarView = ({ tasks }) => {
    // 1. State quản lý tháng/năm đang xem (Subject trong Observer)
    const [currentDate, setCurrentDate] = useState(new Date());

    // 2. Logic tính toán ngày tháng
    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    // Điều chỉnh để Thứ 2 là ngày đầu tuần thay vì Chủ Nhật (JS mặc định 0 là CN)
    const startOffset = (firstDayOfMonth(year, month) + 6) % 7;

    const monthNames = ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
        "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"];

    // 3. Hàm điều hướng (Trigger thay đổi trạng thái)
    const changeMonth = (offset) => {
        setCurrentDate(new Date(year, month + offset, 1));
    };

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[600px]">
            {/* Header: Điều hướng tháng */}
            <div className="flex items-center justify-between p-6 border-b border-gray-50">
                <h2 className="text-xl font-bold text-gray-800">{monthNames[month]} {year}</h2>
                <div className="flex gap-2">
                    <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ChevronLeft size={20} /></button>
                    <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-sm font-bold text-blue-600 bg-blue-50 rounded-xl">Hôm nay</button>
                    <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ChevronRight size={20} /></button>
                </div>
            </div>

            {/* Lưới Lịch (Kiểu 1) */}
            <div className="flex-1 grid grid-cols-7 border-collapse">
                {/* Thứ trong tuần */}
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => (
                    <div key={day} className="py-2 text-center text-[10px] font-bold text-gray-400 border-b border-gray-50 uppercase tracking-widest bg-gray-50/30">{day}</div>
                ))}

                {/* Các ô ngày trống (đầu tháng) */}
                {[...Array(startOffset)].map((_, i) => <div key={`empty-${i}`} className="border-r border-b border-gray-50 bg-gray-50/10"></div>)}

                {/* Các ô ngày trong tháng */}
                {[...Array(totalDays)].map((_, i) => {
                    const day = i + 1;
                    // Format ngày để so khớp với dữ liệu Task (ví dụ: YYYY-MM-DD)
                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dayTasks = tasks.filter(task => {
                        // Tách chuỗi DD/MM/YYYY của bạn thành mảng [DD, MM, YYYY]
                        const [tDay, tMonth, tYear] = task.deadline.split('/').map(Number);

                        // So khớp với ngày đang render trên lịch
                        return tDay === day && (tMonth - 1) === month && tYear === year;
                    });
                    return (
                        <div key={day} className="border-r border-b border-gray-50 p-2 hover:bg-blue-50/20 transition-all group min-h-[100px] overflow-hidden">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-sm font-bold text-gray-500">{day}</span>
                                <Plus size={12} className="text-gray-300 opacity-0 group-hover:opacity-100 cursor-pointer" />
                            </div>

                            {/* Hiển thị Task trong ngày */}
                            <div className="space-y-1">
                                {dayTasks.map(task => (
                                    <div key={task.id} className={`text-[9px] font-bold px-1.5 py-0.5 rounded border truncate
                                        ${task.priority === 'HIGH' ? 'bg-red-50 text-red-600 border-red-100' :
                                            task.priority === 'MEDIUM' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                'bg-emerald-50 text-emerald-600 border-emerald-100'}
                                    `}>
                                        {task.title}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CalendarView;