import React, { useState } from "react";
import Sidebar from "../../components/modules/workspace/Sidebar";
import Toolbar from "../../components/modules/workspace/Toolbar";
import Taskcard from "../../components/modules/workspace/Taskcard";

const MOCK_TASKS = [
  { id: 1, title: "Thiết kế UI Dashboard", priority: "HIGH", deadline: "12/02/2026", status: "TODO" },
  { id: 2, title: "Học ReactJS cơ bản", priority: "MEDIUM", deadline: "14/02/2026", status: "DOING" },
  { id: 3, title: "Đi họp nhóm Project", priority: "LOW", deadline: "15/02/2026", status: "TODO" },
  { id: 4, title: "Fix lỗi API Login", priority: "HIGH", deadline: "10/02/2026", status: "OVERDUE" },
  { id: 5, title: "Viết báo cáo đồ án", priority: "MEDIUM", deadline: "20/02/2026", status: "TODO" },
];

const WorkspacePage = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const [viewMode, setViewMode] = useState('GRID');

    const handleSearch = (keyword) => {
        console.log("Received Keyword:", keyword)
        //working here soooooonnnn
    }
    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar
                isCollapsed={isCollapsed}
                toggleSidebar={() => setIsCollapsed(!isCollapsed)}
            />
            <main className="flex-1 flex flex-col h-full relative">
                {/* Chart here but not yetttt */}

                <div className="flex-1 flex flex-col overflow-hidden">

                    <Toolbar
                        viewMode={viewMode}
                        setViewMode={setViewMode}
                        onSearch={handleSearch}
                    />

                    <div className="flex-1 p-6 bg-gray-50 overflow-y-auto">
                        {/* Logic hiển thị danh sách Task */}
                        {viewMode === 'GRID' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {MOCK_TASKS.map((task) => (
                                    <Taskcard key={task.id} task={task} />
                                ))}
                            </div>
                        ) : (
                            // Nếu không phải Grid thì hiện thông báo tạm
                            <div className="border-2 border-dashed border-gray-300 rounded-xl h-full flex flex-col items-center justify-center text-gray-400">
                                <p className="text-xl font-bold mb-2">View mode: {viewMode}</p>
                                <p className="text-sm">Chức năng đang phát triển...</p>
                            </div>
                        )}
                    </div>

                </div>
            </main>
        </div>
    );
}

export default WorkspacePage;

