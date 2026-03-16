import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Inbox, Calendar, Star, Plus, Settings } from 'lucide-react';
import SettingsPopover from "./SettingsPopover";

const Sidebar = ({ isCollapsed, toggleSidebar, onOpenModal}) => {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false); 
    const [theme, setTheme] = useState('light');
    const categories = [
        { id: 1, name: "Học tập", color: "bg-blue-400", count: 5 },
        { id: 2, name: "Dự án", color: "bg-purple-400", count: 2 },
        { id: 3, name: "Cá nhân", color: "bg-green-400", count: 8 }
    ];

    return (
        <div className={`h-screen bg-white border-r border-gray-200 transition-all duration-300 relative flex flex-col ${isCollapsed ? 'w-20' : 'w-72'} `}>
            {/* Toggle Button */}
            <button onClick={toggleSidebar} className="absolute -right-3 top-10 bg-white border border-gray-200 shadow-sm rounded-full p-1 hover:bg-blue-50 text-blue-600 z-50">
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>

            {/* Logo Section */}
            <div className="p-6 mb-4 flex items-center gap-3 overflow-hidden">
                {/* Logo Icon luôn cố định, không phụ thuộc state isCollapsed */}
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200">
                    W
                </div>

                {/* Phần Text Logo được kiểm soát co giãn và mờ dần */}
                <div className={`flex flex-col transition-all duration-300 ease-in-out ${isCollapsed ? 'w-0 opacity-0 invisible' : 'w-auto opacity-100 visible'}`}>
                    <h1 className="font-extrabold text-lg leading-tight whitespace-nowrap bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                        Personal Work
                    </h1>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">
                        Management
                    </span>
                </div>
            </div>
            {/* 🆕 NÚT THÊM TASK MỚI (Thêm vào đây) */}
            <div className="px-4 mb-6">
                <button 
                    onClick={onOpenModal} // Gọi hàm mở Modal từ App.jsx
                    className={`
                        flex items-center bg-blue-600 hover:bg-blue-700 text-white 
                        rounded-xl shadow-lg shadow-blue-100 transition-all duration-300 group
                        ${isCollapsed ? 'w-10 h-10 justify-center ml-1' : 'w-full py-3 px-4 justify-start gap-3'}
                    `}
                >
                    <Plus size={20} className="flex-shrink-0" />
                    <span className={`
                        font-bold text-sm whitespace-nowrap transition-all duration-300
                        ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100 block'}
                    `}>
                        Create Task
                    </span>
                </button>
            </div>
            {/* Navigation chính */}
            <nav className="flex-1 px-4 overflow-x-hidden overflow-y-auto">
                <div className="space-y-1 mb-8">
                    <SidebarItem icon={<Inbox size={18} />} label="Tất cả Task" count={15} isCollapsed={isCollapsed} active />
                    <SidebarItem icon={<Calendar size={18} />} label="Hôm nay" count={3} isCollapsed={isCollapsed} />
                    <SidebarItem icon={<Star size={18} />} label="Quan trọng" isCollapsed={isCollapsed} />
                </div>

                {/* Categories Section (Ánh xạ từ bảng Categories trong DB) */}
                <div className={`mt-6 px-2 transition-all duration-300 ease-in-out ${isCollapsed ? 'opacity-0 invisible' : 'opacity-100 visible'}`}>
                    <div className="flex justify-between items-center px-2 mb-3">
                        {/* whitespace-nowrap ngăn tiêu đề "DANH MỤC" bị nhảy dòng */}
                        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
                            Danh mục
                        </h2>
                        <Plus size={14} className="text-gray-400 cursor-pointer hover:text-blue-500 flex-shrink-0" />
                    </div>

                    <div className="space-y-1">
                        {categories.map(cat => (
                            <div key={cat.id} className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-gray-50 text-gray-600 cursor-pointer group transition-colors">
                                <div className="flex items-center gap-3 min-w-0"> {/* min-w-0 giúp con bên trong flexbox co giãn đúng */}
                                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cat.color}`}></div>

                                    {/* Chìa khóa đây: whitespace-nowrap giữ tên danh mục trên 1 hàng */}
                                    <span className="text-sm font-medium whitespace-nowrap overflow-hidden">
                                        {cat.name}
                                    </span>
                                </div>

                                <span className="text-xs text-gray-400 group-hover:text-blue-500 flex-shrink-0 transition-opacity">
                                    {cat.count}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </nav>
            {/* User Profile Section - Settings to ngang SidebarItem */}
            <div className={`mt-auto border-t border-gray-100 transition-all duration-300 ${isCollapsed ? 'p-2 pt-14' : 'p-4'}`}>
                <SettingsPopover 
                    isOpen={isSettingsOpen} 
                    onClose={() => setIsSettingsOpen(false)} 
                    theme={theme} 
                    setTheme={setTheme}
                    onLogout={() => console.log("Logout!")}
                />
                <div className="relative flex items-center p-2 rounded-2xl transition-all duration-300 group">
                    {/* Nút Cài đặt - To bằng SidebarItem */}
                    <button onClick={() => setIsSettingsOpen(!isSettingsOpen)} className={`
            absolute transition-all duration-500 ease-in-out text-gray-400 hover:text-blue-600 
            hover:bg-blue-50 rounded-xl flex items-center justify-center
            w-11 h-11 ${isCollapsed ? 'top-[-48px] left-1/2 -translate-x-1/2' : 'right-0 top-1/2 -translate-y-1/2'}`}>
                        <Settings size={20} /> {/* Tăng size icon lên 20 cho cân đối */}
                    </button>

                    <div className="flex items-center min-w-0 overflow-hidden shrink-0">
                        {/* Avatar - Giữ w-8 để thẳng hàng với trục Icon logo */}
                        <div className={`flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold shadow-sm transition-all duration-300 ml-1.5`}>
                            JD
                        </div>

                        {/* Thông tin User */}
                        <div className={`
                flex flex-col transition-all duration-300 ease-in-out
                ${isCollapsed ? 'w-0 opacity-0 invisible ml-0' : 'w-auto opacity-100 visible ml-3'}
            `}>
                            <span className="text-sm font-bold text-gray-800 whitespace-nowrap">John Doe</span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider whitespace-nowrap">SV Năm 3</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
const SidebarItem = ({ icon, label, count, isCollapsed, active }) => (
    <div className={`
        flex items-center p-3 rounded-xl cursor-pointer transition-all duration-300
        ${active ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}
        ${isCollapsed ? 'justify-center' : 'justify-between'} 
    `}>
        <div className="flex items-center gap-3 min-w-0">
            {/* Bọc icon trong một div cố định để tránh bị scale */}
            <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                {icon}
            </div>

            {/* Dùng opacity và whitespace-nowrap để text xuất hiện mượt hơn */}
            <span className={`
                text-sm font-semibold whitespace-nowrap overflow-hidden transition-all duration-300
                ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}
            `}>
                {label}
            </span>
        </div>

        {!isCollapsed && count !== undefined && (
            <span className="text-xs font-bold transition-opacity duration-300">
                {count}
            </span>
        )}
    </div>
);

export default Sidebar;