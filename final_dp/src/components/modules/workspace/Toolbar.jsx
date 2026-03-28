import React, { useState, useRef } from "react"; // Thêm useState ở đây
import {
  Search, Filter, LayoutGrid, List, Calendar,
  Upload, Download, FileJson, FileSpreadsheet, Undo2
} from 'lucide-react';
import FilterPanel from "./FilterPanel"; // Import trực tiếp vào đây

const Toolbar = ({ viewMode, setViewMode, onSearch, onImportData, onUndo, categories, onApplyFilter, onResetFilter }) => {
  // Tự quản lý trạng thái đóng mở Filter tại đây
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const fileInputRef = useRef(null);
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && onImportData) {
      onImportData(file); // 4. Gửi file lên cho WorkspacePage xử lý
    }
  }
  const handleExportCSV = () => {
    window.location.href = "http://localhost:8080/api/tasks/export";
  };
  return (
    <div className="flex justify-between items-center p-4 bg-white border-b border-gray-200">
      <div className="flex items-center gap-3 w-1/2">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Tìm kiếm task..."
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border-none"
          />
        </div>

        {/* Cụm nút Lọc */}
        <div className="relative"> {/* Phải có relative để FilterPanel hít theo */}
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)} // Đảo trạng thái khi bấm
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 rounded-xl border border-gray-200 text-sm font-bold transition-all active:scale-95"
          >
            <Filter size={16} />
            <span>Lọc</span>
          </button>

          {/* Hiển thị FilterPanel ngay tại đây */}
          <FilterPanel
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            categories={categories}
            onApplyFilter={onApplyFilter}
            onResetFilter={onResetFilter}
          />
        </div>
        <div className="flex items-center gap-1 pl-3 border-l border-gray-200">
          <button
            title="Nhập từ Excel/CSV (Adapter Pattern)"
            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
            onClick={() => fileInputRef.current.click()}
          >
            <Upload size={18} />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".xlsx, .xls, .csv"
          />
          <button
            title="Xuất ra CSV (Factory Method)"
            className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all active:scale-95"
            onClick={handleExportCSV} // <--- GỌI HÀM EXPORT TẠI ĐÂY
          >
            <Download size={18} />
          </button>
          <button
            onClick={onUndo}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
            title="Hoàn tác"
          >
          <Undo2 size={20} />
          </button>
        </div>
      </div>

      {/* Cụm View Mode giữ nguyên như cũ */}
      <div className="flex bg-gray-100 p-1.5 rounded-xl border border-gray-200">
        <button onClick={() => setViewMode('GRID')} className={`p-2 rounded-lg ${viewMode === 'GRID' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}>
          <LayoutGrid size={18} />
        </button>
        <button onClick={() => setViewMode('LIST')} className={`p-2 rounded-lg ${viewMode === 'LIST' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}>
          <List size={18} />
        </button>
        <button onClick={() => setViewMode('CALENDAR')} className={`p-2 rounded-lg ${viewMode === 'CALENDAR' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}>
          <Calendar size={18} />
        </button>
      </div>
    </div>
  );
};

export default Toolbar;