import React, { useState } from "react";
import { X, Filter, ChevronRight, Circle, AlertCircle, CheckCircle2 } from 'lucide-react';

const FilterPanel = ({ isOpen, onClose, categories = [], onApplyFilter, onResetFilter }) => {
  const [localFilters, setLocalFilters] = useState({
    status: '',
    priority: '',
    categoryIds: [],
    sortTime: '',
    sortAlpha: ''
  });

  if (!isOpen) return null;

  // Dữ liệu mẫu để hiển thị UI
  const priorities = [
    { value: 'HIGH', label: 'Ưu tiên cao', color: 'text-red-500' },
    { value: 'MEDIUM', label: 'Trung bình', color: 'text-amber-500' },
    { value: 'LOW', label: 'Ưu tiên thấp', color: 'text-emerald-500' }
  ];

  const toggleCategory = (catId) => {
    setLocalFilters(prev => {
      if (prev.categoryIds.includes(catId)) {
        return { ...prev, categoryIds: prev.categoryIds.filter(id => id !== catId) };
      }
      return { ...prev, categoryIds: [...prev.categoryIds, catId] };
    });
  };

  const handleSortChange = (type, value) => {
    if (type === 'sortTime') {
      setLocalFilters(prev => ({ ...prev, sortTime: value, sortAlpha: '' }));
    } else {
      setLocalFilters(prev => ({ ...prev, sortAlpha: value, sortTime: '' }));
    }
  };

  const handleReset = () => {
    setLocalFilters({ status: '', priority: '', categoryIds: [], sortTime: '', sortAlpha: '' });
    if (onResetFilter) onResetFilter();
    onClose();
  };

  const handleApply = () => {
    if (onApplyFilter) onApplyFilter(localFilters);
    onClose();
  };

  return (
    <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 z-[100] animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50 rounded-t-3xl">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-blue-600" />
            <h3 className="text-sm font-black uppercase tracking-widest text-gray-800">Bộ lọc thông minh</h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors text-gray-400">
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-6 overflow-y-auto max-h-[60vh]">
          
          {/* Nhóm 1: Lọc theo Trạng thái */}
          <section className="space-y-3">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <ChevronRight size={12} /> Trạng thái
            </h4>
            <div className="flex flex-col gap-1">
              {['TODO', 'IN_PROGRESS', 'DONE'].map((status) => {
                const isSelected = localFilters.status === status;
                return (
                  <button 
                    key={status} 
                    onClick={() => setLocalFilters({ ...localFilters, status: isSelected ? '' : status })}
                    className={`flex items-center gap-3 p-2 rounded-xl text-sm font-bold transition-colors ${isSelected ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-gray-600'}`}
                  >
                    {isSelected ? <CheckCircle2 size={16} className="text-blue-600" /> : <Circle size={16} className="text-gray-300" />}
                    {status}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Nhóm 2: Lọc theo Độ ưu tiên */}
          <section className="space-y-3">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <ChevronRight size={12} /> Mức độ ưu tiên
            </h4>
            <div className="flex flex-wrap gap-2">
              {priorities.map((p) => {
                const isSelected = localFilters.priority === p.value;
                return (
                  <button 
                    key={p.value}
                    onClick={() => setLocalFilters({ ...localFilters, priority: isSelected ? '' : p.value })}
                    className={`px-4 py-2 rounded-xl border-2 text-[10px] font-black uppercase transition-all flex items-center gap-2
                      ${isSelected ? 'bg-gray-800 text-white border-gray-800' : `bg-gray-50 ${p.color} border-transparent hover:border-gray-200`}`}
                  >
                    <AlertCircle size={12} />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Nhóm 3: Lọc theo Danh mục (Tạm thời để trống) */}
          <section className="space-y-3">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <ChevronRight size={12} /> Danh mục
            </h4>
            {categories.length > 0 ? (
              <div className="flex flex-col gap-1 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                {categories.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl cursor-pointer group transition-colors">
                    <input 
                      type="checkbox" 
                      checked={localFilters.categoryIds.includes(cat.id)}
                      onChange={() => toggleCategory(cat.id)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                    />
                    <span className="text-sm font-bold text-gray-600 group-hover:text-gray-800">{cat.name}</span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center rounded-xl bg-gray-50 border border-dashed border-gray-200">
                <span className="text-xs font-medium text-gray-400 italic">Chưa có danh mục...</span>
              </div>
            )}
          </section>

          {/* Nhóm 4: Lọc theo Thời gian (Deadline) */}
          <section className="space-y-3">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <ChevronRight size={12} /> Thời gian
            </h4>
            <div className="space-y-1">
              <label className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl cursor-pointer group transition-colors">
                <span className="text-sm font-bold text-gray-500 group-hover:text-gray-800">Tăng dần (Cũ nhất)</span>
                <input 
                  type="radio" 
                  name="sortTime" 
                  checked={localFilters.sortTime === 'ASC'} 
                  onChange={() => handleSortChange('sortTime', 'ASC')} 
                  className="w-4 h-4 rounded-full border-gray-300 text-blue-600 focus:ring-blue-500" 
                />
              </label>
              <label className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl cursor-pointer group transition-colors">
                <span className="text-sm font-bold text-gray-500 group-hover:text-gray-800">Giảm dần (Mới nhất)</span>
                <input 
                  type="radio" 
                  name="sortTime" 
                  checked={localFilters.sortTime === 'DESC'} 
                  onChange={() => handleSortChange('sortTime', 'DESC')} 
                  className="w-4 h-4 rounded-full border-gray-300 text-blue-600 focus:ring-blue-500" 
                />
              </label>
            </div>
          </section>

          {/* Nhóm 5: Lọc theo Bảng chữ cái */}
          <section className="space-y-3 pb-2">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <ChevronRight size={12} /> Bảng chữ cái
            </h4>
            <div className="space-y-1">
              <label className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl cursor-pointer group transition-colors">
                <span className="text-sm font-bold text-gray-500 group-hover:text-gray-800">A - Z</span>
                <input 
                  type="radio" 
                  name="sortAlpha" 
                  checked={localFilters.sortAlpha === 'ASC'} 
                  onChange={() => handleSortChange('sortAlpha', 'ASC')} 
                  className="w-4 h-4 rounded-full border-gray-300 text-blue-600 focus:ring-blue-500" 
                />
              </label>
              <label className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl cursor-pointer group transition-colors">
                <span className="text-sm font-bold text-gray-500 group-hover:text-gray-800">Z - A</span>
                <input 
                  type="radio" 
                  name="sortAlpha" 
                  checked={localFilters.sortAlpha === 'DESC'} 
                  onChange={() => handleSortChange('sortAlpha', 'DESC')} 
                  className="w-4 h-4 rounded-full border-gray-300 text-blue-600 focus:ring-blue-500" 
                />
              </label>
            </div>
          </section>

        </div>

        {/* Footer: Reset & Apply */}
        <div className="p-4 border-t border-gray-50 flex gap-2">
          <button onClick={handleReset} className="flex-1 py-2 text-[10px] font-bold text-gray-400 hover:text-gray-600 transition-colors">Làm mới</button>
          <button onClick={handleApply} className="flex-[2] py-2 bg-blue-600 text-white text-[10px] font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors">Áp dụng</button>
        </div>
      </div>
  );
};

export default FilterPanel;