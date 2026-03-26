import React, { useEffect, useRef } from 'react';
import { Moon, Sun, LogOut } from 'lucide-react';

const SettingsPopover = ({ isOpen, onClose, isDarkMode, onToggleTheme, onLogout, isCollapsed }) => {
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        onClose();
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={popoverRef}
      className={`absolute z-[100] w-60 bg-white rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-2 transition-all duration-200 animate-in fade-in slide-in-from-bottom-2 ${
        isCollapsed ? 'left-full ml-2 bottom-4' : 'right-0 bottom-14'
      }`}
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between px-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors group">
          <div className="flex items-center gap-3">
            {isDarkMode ? (
              <Moon size={18} className="text-blue-400" />
            ) : (
              <Sun size={18} className="text-amber-500" />
            )}
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300">
              {isDarkMode ? 'DARK MODE' : 'LIGHT MODE'}
            </span>
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleTheme();
            }}
            className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${
              isDarkMode ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <div
              className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300 ${
                isDarkMode ? 'left-6' : 'left-1'
              }`}
            ></div>
          </button>
        </div>

        <div className="h-px bg-gray-50 dark:bg-gray-700 my-1 mx-2"></div>

        <button 
          onClick={onLogout} 
          className="flex items-center gap-3 w-full px-3 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
        >
          <LogOut size={18} />
          <span className="text-sm font-bold">Đăng xuất</span>
        </button>
      </div>

      <div
        className={`absolute w-3 h-3 bg-white dark:bg-gray-800 rotate-45 border-gray-100 dark:border-gray-700 ${
          isCollapsed
            ? '-left-1.5 bottom-6 border-l border-b'
            : '-bottom-1.5 right-4 border-r border-b'
        }`}
      ></div>
    </div>
  );
};

export default SettingsPopover;