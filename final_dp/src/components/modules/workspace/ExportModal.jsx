import React, { useState } from 'react';

const ExportModal = ({ isOpen, onClose, categories, onExport }) => {
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [includeCompleted, setIncludeCompleted] = useState(false);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="p-6 border-b border-gray-50">
                    <h3 className="text-lg font-bold text-gray-800">Xuat du lieu</h3>
                </div>
                
                <div className="p-6 space-y-6">
                    {/* Dropbox chọn Category */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                            Chon danh muc
                        </label>
                        <select 
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="ALL">Tat ca danh muc</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Checkbox chọn trang thai */}
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => setIncludeCompleted(!includeCompleted)}>
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${includeCompleted ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-200'}`}>
                            {includeCompleted && <div className="w-2 h-2 bg-white rounded-full"></div>}
                        </div>
                        <span className="text-sm font-bold text-gray-600">Bao gom cong viec da hoan thanh</span>
                    </div>
                </div>

                <div className="p-6 bg-gray-50 flex gap-3">
                    <button 
                        onClick={onClose}
                        className="flex-1 py-3 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        Huy
                    </button>
                    <button 
                        onClick={() => onExport(selectedCategory, includeCompleted)}
                        className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                    >
                        Tai xuong CSV
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExportModal;