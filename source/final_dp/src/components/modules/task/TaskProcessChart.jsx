import React from 'react';

const TaskProcessChart = ({ tasks }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedCount = tasks.filter(t => t.status === 'DONE').length;
    
    const pendingCount = tasks.filter(t => t.status !== 'DONE').length;

    const overdueCount = tasks.filter(t => {
        if (!t.deadline || t.status === 'DONE') return false;
        return new Date(t.deadline) < today;
    }).length;

    const total = tasks.length || 1;

    return (
        <div className="bg-[var(--bg-surface)] p-6 rounded-3xl border border-[var(--border-base)] shadow-sm mb-6">
            <div className="grid grid-cols-3 gap-8">
                <div>
                    <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-1">Completed</p>
                    <h4 className="text-2xl font-black text-green-500">{completedCount}</h4>
                    <div className="w-full h-1.5 bg-[var(--bg-main)] rounded-full mt-2 overflow-hidden">
                        <div 
                            className="h-full bg-green-500 transition-all duration-500" 
                            style={{ width: `${(completedCount / total) * 100}%` }}
                        ></div>
                    </div>
                </div>

                <div>
                    <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-1">Doing</p>
                    <h4 className="text-2xl font-black text-blue-600 dark:text-blue-400">{pendingCount}</h4>
                    <div className="w-full h-1.5 bg-[var(--bg-main)] rounded-full mt-2 overflow-hidden">
                        <div 
                            className="h-full bg-blue-600 transition-all duration-500" 
                            style={{ width: `${(pendingCount / total) * 100}%` }}
                        ></div>
                    </div>
                </div>

                <div>
                    <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-1">Expired</p>
                    <h4 className="text-2xl font-black text-red-500 dark:text-red-400">{overdueCount}</h4>
                    <div className="w-full h-1.5 bg-[var(--bg-main)] rounded-full mt-2 overflow-hidden">
                        <div 
                            className="h-full bg-red-500 transition-all duration-500" 
                            style={{ width: `${(overdueCount / total) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskProcessChart;