import React, { useState, useEffect } from 'react';
import { X, FolderPlus, Edit3 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CategoryModal = ({ isOpen, onClose, onAdd, editData = null, onRefresh }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('bg-blue-400');
  const [loading, setLoading] = useState(false);

  const colorOptions = [
    { name: 'Blue', class: 'bg-blue-400', value: 'blue' },
    { name: 'Purple', class: 'bg-purple-400', value: 'purple' },
    { name: 'Green', class: 'bg-green-400', value: 'green' },
    { name: 'Yellow', class: 'bg-yellow-400', value: 'yellow' },
    { name: 'Red', class: 'bg-red-400', value: 'red' },
  ];

  useEffect(() => {
    if (editData && isOpen) {
      setName(editData.name || '');
      setColor(colorOptions.find(c => c.value === editData.color)?.class || 'bg-blue-400');
    } else if (!editData && isOpen) {
      setName('');
      setColor('bg-blue-400');
    }
  }, [editData, isOpen]);

  // Di chuyển return sớm xuống dưới các hooks để fix lỗi vi phạm Rules of Hooks
  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!name.trim()) return;
    
    setLoading(true);
    try {
      const selectedColor = colorOptions.find(c => c.class === color)?.value || 'blue';
      const url = editData ? `http://localhost:8080/api/categories/${editData.id}` : 'http://localhost:8080/api/categories';
      const method = editData ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ 
          name: name.trim(), 
          color: selectedColor
        }),
      });
      
      if (response.ok) {
        const newCategory = await response.json();
        if (onRefresh) {
            onRefresh();
        } else if (onAdd && !editData) {
            onAdd(newCategory);
        }
        toast.success(editData ? 'Cập nhật danh mục thành công' : 'Tạo danh mục thành công');
        onClose();
      } else {
        toast.error('Lỗi khi lưu danh mục');
      }
    } catch (error) {
      console.error('Lỗi:', error);
      toast.error('Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[99999] pointer-events-none">
      <div className="bg-white rounded-3xl p-6 w-100 shadow-2xl border border-gray-100 pointer-events-auto animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            {editData ? (
              <><Edit3 size={20} className="text-blue-600" /> Cập Nhật Danh Mục</>
            ) : (
              <><FolderPlus size={20} className="text-blue-600" /> Thêm Danh Mục</>
            )}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-2">Tên danh mục</label>
            <input 
              autoFocus
              className="w-full border-2 border-gray-50 bg-gray-50 rounded-2xl p-4 focus:bg-white focus:border-blue-500 outline-none transition-all font-bold text-gray-700"
              placeholder="Ví dụ: Freelance, Sức khỏe..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-2">Màu nhận diện</label>
            <div className="flex gap-3">
              {colorOptions.map((c) => (
                <button
                  key={c.class}
                  onClick={() => setColor(c.class)}
                  className={`w-8 h-8 rounded-full ${c.class} transition-all ${color === c.class ? 'ring-4 ring-blue-100 scale-125' : 'hover:scale-110'}`}
                  disabled={loading}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button onClick={onClose} className="flex-1 py-3 text-sm font-bold text-gray-400 hover:text-gray-600 disabled:opacity-60" disabled={loading}>Hủy</button>
          <button 
            onClick={handleSubmit}
            disabled={loading || !name.trim()}
            className="flex-2 py-3 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-100 active:scale-95 transition-all disabled:opacity-60"
          >
            {loading ? 'Đang xử lý...' : (editData ? 'Cập Nhật' : 'Tạo Danh Mục')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;