import React, { useState, useEffect } from 'react';
import { X, Trash2, Edit2, Settings2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const colorMap = {
  'blue': 'bg-blue-400',
  'purple': 'bg-purple-400',
  'green': 'bg-green-400',
  'yellow': 'bg-yellow-400',
  'red': 'bg-red-400',
};

const ManageCategoriesModal = ({ isOpen, onClose, categories, onRefresh, onOpenEdit }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSelectedIds([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(categories.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    
    const confirmDelete = window.confirm(`Bạn có chắc chắn muốn xóa ${selectedIds.length} danh mục này?`);
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      await Promise.all(
        selectedIds.map(id => 
          fetch(`http://localhost:8080/api/categories/${id}`, {
            method: 'DELETE',
            credentials: 'include'
          })
        )
      );
      toast.success(`Đã xóa ${selectedIds.length} danh mục thành công`);
      setSelectedIds([]);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Lỗi khi xóa danh mục:', error);
      toast.error('Có lỗi xảy ra khi xóa danh mục');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-[var(--bg-surface)] rounded-3xl w-[400px] shadow-2xl border border-[var(--border-base)] overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-dim)] flex justify-between items-center bg-[var(--bg-surface)]">
          <h2 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
            <Settings2 size={20} className="text-blue-600" />
            Quản Lý Danh Mục
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-400 hover:rotate-90">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 bg-[var(--bg-input)] flex items-center justify-between border-b border-[var(--border-base)]">
          <label className="flex items-center gap-3 cursor-pointer text-sm font-bold text-[var(--text-secondary)] select-none">
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              checked={categories.length > 0 && selectedIds.length === categories.length}
              onChange={handleSelectAll}
            />
            Chọn tất cả
          </label>
          
          {selectedIds.length > 0 && (
            <button 
              onClick={handleDeleteSelected}
              disabled={isDeleting}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50"
            >
              <Trash2 size={14} />
              Xóa ({selectedIds.length})
            </button>
          )}
        </div>

        <div className="max-h-[300px] overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {categories.length === 0 ? (
            <p className="text-center text-sm text-gray-400 font-medium py-4">Chưa có danh mục nào</p>
          ) : (
            categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-3 bg-[var(--bg-surface)] border border-[var(--border-base)] rounded-xl hover:border-blue-100 dark:hover:border-blue-900/50 hover:shadow-sm transition-all group">
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={selectedIds.includes(cat.id)}
                    onChange={() => handleSelectOne(cat.id)}
                  />
                  <div className={`w-3 h-3 rounded-full ${colorMap[cat.color] || 'bg-blue-400'}`}></div>
                  <span className="text-sm font-bold text-gray-700">{cat.name}</span>
                </div>
                <button 
                  onClick={() => onOpenEdit(cat)}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  title="Chỉnh sửa"
                >
                  <Edit2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageCategoriesModal;