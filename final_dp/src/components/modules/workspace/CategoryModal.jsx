import React, { useState } from 'react';
import { X, FolderPlus, Palette } from 'lucide-react';

const CategoryModal = ({ isOpen, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('bg-blue-400');

  if (!isOpen) return null;

  const colorOptions = [
    { name: 'Blue', class: 'bg-blue-400' },
    { name: 'Purple', class: 'bg-purple-400' },
    { name: 'Green', class: 'bg-green-400' },
    { name: 'Yellow', class: 'bg-yellow-400' },
    { name: 'Red', class: 'bg-red-400' },
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[10000] pointer-events-none">
      <div className="bg-white rounded-3xl p-6 w-[400px] shadow-2xl border border-gray-100 pointer-events-auto animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <FolderPlus size={20} className="text-blue-600" />
            Thêm Danh Mục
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
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button onClick={onClose} className="flex-1 py-3 text-sm font-bold text-gray-400 hover:text-gray-600">Hủy</button>
          <button 
            onClick={() => {
              if(!name) return;
              onAdd({ name, color });
              setName('');
              onClose();
            }}
            className="flex-[2] py-3 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-100 active:scale-95 transition-all"
          >
            Tạo Danh Mục
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;