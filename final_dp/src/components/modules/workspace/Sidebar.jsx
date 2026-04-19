import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Inbox, Calendar, Star, Plus, Settings, AlertCircle, Settings2 } from 'lucide-react';
import SettingsPopover from "./SettingsPopover";

const Sidebar = ({
    isCollapsed,
    toggleSidebar,
    onOpenModal,
    onOpenCategoryModal,
    onOpenManageCategoryModal,
    onFilterChange,
    activeFilter,
    categories = [],
    onLogout,
    user,
    importantBadgeCount,
    isDarkMode, 
    onToggleTheme,
}) => {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [theme, setTheme] = useState('light');

    const getInitials = (name) => {
        if (!name) return "??";
        const words = name.trim().split(/\s+/);
        if (words.length === 1) return words[0].charAt(0).toUpperCase();

        return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
    };

    return (
        <div className={`h-screen bg-[var(--bg-sidebar)] border-r border-[var(--border-base)] transition-all duration-300 relative flex flex-col ${isCollapsed ? 'w-20' : 'w-72'} `}>
            <button onClick={toggleSidebar} className="absolute -right-3 top-10 bg-[var(--bg-surface)] border border-[var(--border-base)] shadow-sm rounded-full p-1 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 z-50 transition-colors">
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>

            <div className="p-6 mb-4 flex items-center gap-3 overflow-hidden">
                <div className="shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200">
                    TF
                </div>
                <div className={`flex flex-col transition-all duration-300 ease-in-out ${isCollapsed ? 'w-0 opacity-0 invisible' : 'w-auto opacity-100 visible'}`}>
                    <h1 className="font-extrabold text-lg leading-tight whitespace-nowrap bg-clip-text text-transparent bg-linear-to-r from-blue-600 to-green-600">
                        Personal Work
                    </h1>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">
                        Management
                    </span>
                </div>
            </div>

            <div className="px-4 mb-6">
                <button
                    onClick={onOpenModal}
                    className={`flex items-center bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg transition-all duration-300 group ${isCollapsed ? 'w-10 h-10 justify-center ml-1' : 'w-full py-3 px-4 justify-start gap-3'}`}
                >
                    <Plus size={20} className="shrink-0" />
                    <span className={`font-bold text-sm whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100 block'}`}>
                        Create Task
                    </span>
                </button>
            </div>

            <nav className={`flex-1 overflow-x-hidden overflow-y-auto scrollbar-hide ${isCollapsed ? 'px-2' : 'px-4'}`}>
                <div className="space-y-1 mb-8">
                    <SidebarItem
                        icon={<Inbox size={18} />}
                        label="Tất cả Task"
                        isCollapsed={isCollapsed}
                        active={activeFilter === 'ALL'}
                        onClick={() => onFilterChange('ALL')}
                    />
                    <SidebarItem
                        icon={<Calendar size={18} />}
                        label="Đã hoàn thành"
                        active={activeFilter === 'COMPLETED'}
                        onClick={() => onFilterChange('COMPLETED')}
                        isCollapsed={isCollapsed}
                    />
                    <SidebarItem
                        icon={<AlertCircle size={18} className={activeFilter === 'OVERDUE' ? 'text-red-600' : 'text-gray-400'} />}
                        label="Quá hạn"
                        active={activeFilter === 'OVERDUE'}
                        onClick={() => onFilterChange('OVERDUE')}
                        isCollapsed={isCollapsed}
                    />
                    <SidebarItem
                        icon={<Star size={18} />}
                        label="Quan trọng"
                        isCollapsed={isCollapsed}
                        active={activeFilter === 'IMPORTANT'}
                        onClick={() => onFilterChange('IMPORTANT')}
                        badgeCount={importantBadgeCount}
                    />
                </div>

                <div className={`mt-6 px-2 transition-all duration-300 ease-in-out ${isCollapsed ? 'hidden' : 'block'}`}>
                    <div className="flex justify-between items-center px-2 mb-3">
                        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
                            Danh mục
                        </h2>
                        <div className="flex gap-2">
                            <Settings2
                                size={14}
                                className="text-gray-400 cursor-pointer hover:text-blue-500 shrink-0 transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenManageCategoryModal();
                                }}
                            />
                            <Plus
                                size={14}
                                className="text-gray-400 cursor-pointer hover:text-blue-500 shrink-0 transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenCategoryModal();
                                }}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        {categories.map(cat => (
                            <div
                                key={cat.id}
                                onClick={() => onFilterChange(`CAT_${cat.id}`)}
                                className={`flex items-center rounded-xl cursor-pointer group transition-all duration-200 ${activeFilter === `CAT_${cat.id}` 
                                    ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold shadow-sm' 
                                    : 'hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-600 dark:text-gray-400'} 
                                    ${isCollapsed ? 'justify-center p-3' : 'justify-between px-3 py-2'}`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-2 h-2 rounded-full shrink-0 ${cat.color} ${isCollapsed ? 'mx-auto' : ''}`}></div>
                                    <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                                        {cat.name}
                                    </span>
                                </div>
                                <span className={`text-xs text-gray-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 shrink-0 transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                                    {cat.count || 0}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </nav>

            <div className={`mt-auto border-t border-gray-100 transition-all duration-300 ${isCollapsed ? 'p-2 pt-14' : 'p-4'}`}>
                <div className="relative flex items-center p-2 rounded-2xl transition-all duration-300 group">
                    <SettingsPopover
                        isOpen={isSettingsOpen}
                        onClose={() => setIsSettingsOpen(false)}
                        theme={theme}
                        setTheme={setTheme}
                        onLogout={onLogout}
                        isCollapsed={isCollapsed}
                        isDarkMode={isDarkMode} 
                        onToggleTheme={onToggleTheme}
                    />

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsSettingsOpen(!isSettingsOpen);
                        }}
                        className={`absolute transition-all duration-500 ease-in-out text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl flex items-center justify-center w-11 h-11 ${isCollapsed ? '-top-12 left-1/2 -translate-x-1/2' : 'right-0 top-1/2 -translate-y-1/2'}`}
                    >
                        <Settings size={20} />
                    </button>

                    <div className="flex items-center min-w-0 overflow-hidden shrink-0">
                        <div className="shrink-0 w-8 h-8 rounded-lg bg-linear-to-br from-blue-500 to-green-600 flex items-center justify-center text-white text-[10px] font-bold shadow-sm ml-1.5 uppercase">
                            {getInitials(user?.fullName)}
                        </div>

                        <div className={`flex flex-col transition-all duration-300 ease-in-out ${isCollapsed ? 'w-0 opacity-0 invisible ml-0' : 'w-auto opacity-100 visible ml-3'}`}>
                            <span className="text-sm font-bold text-gray-800 whitespace-nowrap truncate max-w-35">
                                {user?.fullName || "Người dùng"}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium truncate max-w-35">
                                {user?.email}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const SidebarItem = ({ icon, label, count, isCollapsed, active, onClick, badgeCount }) => (
    <div
        onClick={onClick}
        className={`flex items-center p-3 rounded-xl cursor-pointer transition-all duration-300 ${active 
            ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold shadow-sm' 
            : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800'} 
            ${isCollapsed ? 'justify-center' : 'justify-between'}`}
    >
        <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0 w-6 h-6 flex items-center justify-center">
                {icon}
                {badgeCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-white animate-pulse">
                        {badgeCount > 9 ? '9+' : badgeCount}
                    </span>
                )}
            </div>
            <span className={`text-sm whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>{label}</span>
        </div>
    </div>
);

export default Sidebar;