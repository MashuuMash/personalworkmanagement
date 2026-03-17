import React from "react";
import { X, Filter, ChevronRight, Circle, CheckCircle2, AlertCircle, Tag, Folder } from 'lucide-react';

const FilterPanel = ({ isOpen, onClose, filters, setFilters }) => {
  if (!isOpen) return null;

  // Dữ liệu mẫu để hiển thị UI (Sau này sẽ lấy từ DB/Global State)
  const categories = [
    { id: 1, name: "Học tập", color: "bg-blue-400" },
    { id: 2, name: "Dự án", color: "bg-purple-400" },
    { id: 3, name: "Cá nhân", color: "bg-green-400" }
  ];

  const priorities = [
    { value: 'HIGH', label: 'Ưu tiên cao', color: 'text-red-500' },
    { value: 'MEDIUM', label: 'Trung bình', color: 'text-amber-500' },
    { value: 'LOW', label: 'Ưu tiên thấp', color: 'text-emerald-500' }
  ];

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
          
          {/* Nhóm 1: Lọc theo Trạng thái (State Pattern Context) */}
          <section className="space-y-3">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <ChevronRight size={12} /> Trạng thái
            </h4>
            <div className="flex flex-col gap-1">
              {['TODO', 'DOING', 'DONE'].map((status) => (
                <button key={status} className="flex items-center gap-3 p-2 rounded-xl hover:bg-blue-50 text-sm font-bold text-gray-600 transition-colors">
                  <Circle size={16} className="text-gray-300" />
                  {status}
                </button>
              ))}
            </div>
          </section>

          {/* Nhóm 2: Lọc theo Độ ưu tiên (Strategy Pattern) */}
          <section className="space-y-3">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <ChevronRight size={12} /> Mức độ ưu tiên
            </h4>
            <div className="flex flex-wrap gap-2">
              {priorities.map((p) => (
                <button 
                  key={p.value}
                  className={`px-4 py-2 rounded-xl border-2 text-[10px] font-black uppercase transition-all flex items-center gap-2
                    ${p.color.replace('text', 'bg')}/10 ${p.color} border-transparent hover:border-current`}
                >
                  <AlertCircle size={12} />
                  {p.label}
                </button>
              ))}
            </div>
          </section>

          {/* Nhóm 3: Lọc theo Danh mục (Category Strategy) */}
          <section className="space-y-3">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <ChevronRight size={12} /> Danh mục
            </h4>
            <div className="space-y-1">
              {categories.map((cat) => (
                <label key={cat.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl cursor-pointer group transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${cat.color} shadow-sm shadow-current/20`}></div>
                    <span className="text-sm font-bold text-gray-500 group-hover:text-gray-800">{cat.name}</span>
                  </div>
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                </label>
              ))}
            </div>
          </section>

          {/* Nhóm 4: Nhãn (Tags - Many to Many) */}
          <section className="space-y-3 pb-2">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Tag size={12} /> Phân loại theo nhãn
            </h4>
            <div className="relative">
                <input 
                  type="text" 
                  placeholder="Tìm theo nhãn..." 
                  className="w-full pl-4 pr-10 py-3 bg-gray-50 border-none rounded-2xl text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <Tag size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300" />
            </div>
          </section>
        </div>

        {/* Footer: Reset & Apply */}
        <div className="p-4 border-t border-gray-50 flex gap-2">
          <button className="flex-1 py-2 text-[10px] font-bold text-gray-400 hover:text-gray-600">Làm mới</button>
          <button onClick={onClose} className="flex-2 py-2 bg-blue-600 text-white text-[10px] font-bold rounded-xl shadow-lg shadow-blue-100">Áp dụng</button>
        </div>
      </div>
  );
};

export default FilterPanel;