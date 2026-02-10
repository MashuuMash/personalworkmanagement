import React from "react";
import {Search, Filter, LayoutGrid, List, Calendar} from 'lucide-react';

const Toolbar = ({viewMode, setViewMode, onSearch}) => {
    return (
    <div className="flex justify-between items-center p-4 bg-white border-b border-gray-200">
      
      {/* --- CỤM TRÁI: Tìm kiếm & Lọc --- */}
      <div className="flex items-center gap-3 w-1/2">
        {/* Ô Tìm kiếm */}
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Tìm kiếm task..." 
            // Sự kiện onChange: Mỗi lần gõ 1 phím, nó sẽ gọi hàm này
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        {/* Nút Lọc (Chưa có chức năng, làm UI trước) */}
        <button className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200 text-sm font-medium transition-colors">
          <Filter size={16} />
          <span>Lọc</span>
        </button>
      </div>

      {/* --- CỤM PHẢI: Chuyển đổi giao diện (View Mode) --- */}
      <div className="flex bg-gray-100 p-1 rounded-lg">
        {/* Nút Grid View */}
        <button 
          onClick={() => setViewMode('GRID')} // Báo Sếp: "Đổi sang Grid đi!"
          className={`p-2 rounded transition-all ${viewMode === 'GRID' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          title="Xem dạng lưới"
        >
          <LayoutGrid size={18} />
        </button>

        {/* Nút List View */}
        <button 
          onClick={() => setViewMode('LIST')} // Báo Sếp: "Đổi sang List đi!"
          className={`p-2 rounded transition-all ${viewMode === 'LIST' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          title="Xem danh sách"
        >
          <List size={18} />
        </button>

        {/* Nút Calendar View */}
        <button 
          onClick={() => setViewMode('CALENDAR')} 
          className={`p-2 rounded transition-all ${viewMode === 'CALENDAR' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          title="Xem lịch"
        >
          <Calendar size={18} />
        </button>
      </div>

    </div>    
    );
};

export default Toolbar;