import React, { useEffect, useRef } from 'react';
import { Moon, Sun, LogOut } from 'lucide-react';

const SettingsPopover = ({ isOpen, onClose, theme, setTheme, onLogout }) => {
  const popoverRef = useRef(null);

  // Logic tự đóng khi click ra ngoài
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
      className="absolute bottom-16 left-4 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-[100] animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div className="flex flex-col gap-1">
        {/* Nút gạt theme tham khảo từ ThemeToggleButton.jsx của bạn */}
        <div className="flex items-center justify-between px-3 py-3 hover:bg-gray-50 rounded-xl transition-colors">
          <div className="flex items-center gap-3">
            {theme === 'light' ? <Sun size={18} className="text-amber-500" /> : <Moon size={18} className="text-blue-500" />}
            <span className="text-sm font-bold text-gray-700">Giao diện tối</span>
          </div>
          <button 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${theme === 'dark' ? 'bg-blue-600' : 'bg-gray-200'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300 ${theme === 'dark' ? 'left-6' : 'left-1'}`}></div>
          </button>
        </div>

        <div className="h-px bg-gray-50 my-1"></div>

        <button onClick={onLogout} className="flex items-center gap-3 w-full px-3 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors">
          <LogOut size={18} />
          <span className="text-sm font-bold">Đăng xuất</span>
        </button>
      </div>

      {/* Mũi tên trỏ xuống nút Setting */}
      <div className="absolute -bottom-2 left-6 w-4 h-4 bg-white border-r border-b border-gray-100 rotate-45"></div>
    </div>
  );
};

export default SettingsPopover;