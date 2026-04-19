import React, { useState, useRef } from "react";
import {
  Search, Filter, LayoutGrid, List, Calendar,
  Upload, Download, FileJson, FileSpreadsheet, Undo2
} from 'lucide-react';
import FilterPanel from "./FilterPanel";

const Toolbar = ({ viewMode, setViewMode, onSearch, onImportData, onUndo, categories, onApplyFilter, onResetFilter }) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const fileInputRef = useRef(null);
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && onImportData) {
      onImportData(file);
    }
  }
  const handleExportCSV = () => {
    window.location.href = "http://localhost:8080/api/tasks/export";
  };
  return (
    <div className="flex justify-between items-center p-4 bg-[var(--bg-surface)] border-b border-[var(--border-base)]">
      <div className="flex items-center gap-3 w-1/2">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Tìm kiếm task..."
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-input)] rounded-lg text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border-none"
          />
        </div>

        <div className="relative">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center gap-2 px-4 py-2 text-[var(--text-secondary)] hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-800 rounded-xl border border-[var(--border-base)] text-sm font-bold transition-all active:scale-95"
          >
            <Filter size={16} />
            <span>Lọc</span>
          </button>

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
            className="p-2 text-[var(--text-muted)] hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all"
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
            onClick={handleExportCSV}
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

      <div className="flex bg-[var(--bg-input)] p-1.5 rounded-xl border border-[var(--border-base)]">
        <button onClick={() => setViewMode('GRID')} className={`p-2 rounded-lg transition-all ${viewMode === 'GRID' ? 'bg-[var(--bg-surface)] shadow-sm text-blue-600 dark:text-blue-400' : 'text-[var(--text-muted)]'}`}>
          <LayoutGrid size={18} />
        </button>
        <button onClick={() => setViewMode('LIST')} className={`p-2 rounded-lg transition-all ${viewMode === 'LIST' ? 'bg-[var(--bg-surface)] shadow-sm text-blue-600 dark:text-blue-400' : 'text-[var(--text-muted)]'}`}>
          <List size={18} />
        </button>
        <button onClick={() => setViewMode('CALENDAR')} className={`p-2 rounded-lg transition-all ${viewMode === 'CALENDAR' ? 'bg-[var(--bg-surface)] shadow-sm text-blue-600 dark:text-blue-400' : 'text-[var(--text-muted)]'}`}>
          <Calendar size={18} />
        </button>
      </div>
    </div>
  );
};

export default Toolbar;