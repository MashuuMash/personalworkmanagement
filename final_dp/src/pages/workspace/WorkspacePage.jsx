import React, { useState } from "react";
import Sidebar from "../../components/modules/workspace/Sidebar";
import Toolbar from "../../components/modules/workspace/Toolbar";
import Taskcard from "../../components/modules/workspace/Taskcard";
import GridView from "../../components/modules/workspace/views/GridView";
import ListView from "../../components/modules/workspace/views/ListView";
import CalendarView from "../../components/modules/workspace/views/CalendarView";
import TaskModal from "../../components/modules/task/TaskModal";

const MOCK_TASKS = [
    { id: 1, title: "Thiết kế UI Dashboard", priority: "HIGH", deadline: "12/02/2026", status: "TODO", category: "Design", tags: ["UI", "Web"] },
    { id: 2, title: "Học ReactJS cơ bản", priority: "MEDIUM", deadline: "14/02/2026", status: "DOING", category: "Study", tags: ["Frontend"] },
    { id: 3, title: "Đi họp nhóm Project", priority: "LOW", deadline: "15/02/2026", status: "TODO", category: "Work", tags: ["Meeting"] },
    { id: 4, title: "Fix lỗi API Login", priority: "HIGH", deadline: "10/02/2026", status: "OVERDUE", category: "Dev", tags: ["Backend", "Bug"] },
];

const WorkspacePage = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [viewMode, setViewMode] = useState('GRID');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const ViewStrategies = {
        GRID: <GridView tasks={MOCK_TASKS}/>,
        LIST: <ListView tasks={MOCK_TASKS} />,
        CALENDAR: <CalendarView tasks={MOCK_TASKS}/>
    }
    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar
                isCollapsed={isCollapsed}
                toggleSidebar={() => setIsCollapsed(!isCollapsed)}
                onOpenModal={() => setIsModalOpen(true)}
            />
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-50">
                <Toolbar viewMode={viewMode} setViewMode={setViewMode} onSearch={(k) => console.log(k)} />
                
                <div className="flex-1 p-6 overflow-y-auto">
                    {/* Render strategy dựa trên viewMode */}
                    {ViewStrategies[viewMode] || ViewStrategies.GRID}
                </div>
            </main>
            <TaskModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onAdd={(task) => {
                    console.log("Dữ liệu nhận được:", task);
                    setIsModalOpen(false); // Đóng modal sau khi thêm
                }}
            />
        </div>
    );
}

export default WorkspacePage;

