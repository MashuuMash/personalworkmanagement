import React from 'react';
import { X, AlertCircle, Calendar, Star } from 'lucide-react';

const WelcomeModal = ({ isOpen, onClose, count }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={onClose} // Bấm ra ngoài để đóng
        >
            <div 
                className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-300"
                onClick={e => e.stopPropagation()} // Ngăn đóng khi bấm vào thân modal
            >
                {/* Header với nút X */}
                <div className="flex justify-end p-4">
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Nội dung chính */}
                <div className="px-8 pb-10 text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-50 rounded-full mb-6 text-amber-500 animate-bounce">
                        <Star size={40} fill="currentColor" />
                    </div>
                    
                    <h2 className="text-2xl font-black text-gray-800 mb-2">
                        Chào buổi sáng!
                    </h2>
                    <p className="text-gray-500 leading-relaxed mb-8">
                        Bạn đang có <span className="text-amber-600 font-extrabold text-lg">{count}</span> công việc quan trọng hoặc sắp đến hạn cần xử lý ngay.
                    </p>

                    <button 
                        onClick={onClose}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 transition-all active:scale-95"
                    >
                        Bắt đầu làm việc ngay
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WelcomeModal;