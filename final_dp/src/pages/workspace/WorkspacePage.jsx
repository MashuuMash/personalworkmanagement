import React, { useState } from "react";
import Sidebar from "../../components/modules/workspace/Sidebar";
import Toolbar from "../../components/modules/workspace/Toolbar";
import GridView from "../../components/modules/workspace/views/GridView";
import ListView from "../../components/modules/workspace/views/ListView";
import CalendarView from "../../components/modules/workspace/views/CalendarView";
import TaskModal from "../../components/modules/task/TaskModal";
import TaskDetailPanel from "../../components/modules/task/TaskDetailPanel";
import FilterPanel from "../../components/modules/workspace/FilterPanel"; // Import FilterPanel
import CategoryModal from "../../components/modules/workspace/CategoryModal";

const MOCK_TASKS = [
    { id: 1, title: "Thiết kế UI Dashboard", priority: "HIGH", deadline: "12/02/2026", status: "TODO", category: "Design", tags: ["UI", "Web"], description: "Thiết kế giao diện chính cho người dùng." },
    { id: 2, title: "Học ReactJS cơ bản", priority: "MEDIUM", deadline: "14/02/2026", status: "DOING", category: "Study", tags: ["Frontend"], description: "Hoàn thành khóa học React trên Coursera." },
];

const WorkspacePage = () => {
    const [tasks, setTasks] = useState(MOCK_TASKS);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [viewMode, setViewMode] = useState('GRID');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCatModalOpen, setIsCatModalOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false); // State quản lý FilterPanel
    const [selectedTask, setSelectedTask] = useState(null);
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [filters, setFilters] = useState({});
    const getFilteredTasks = () => {
        if (activeFilter === 'ALL') return tasks;
        if (activeFilter === 'IMPORTANT') return tasks.filter(t => t.priority === 'HIGH');
        if (activeFilter === 'TODAY') {
            // Giả lập logic hôm nay dựa trên ngày 12/02/2026 trong Mock Data của bạn
            return tasks.filter(t => t.deadline === "12/02/2026");
        }
        if (activeFilter.startsWith('CAT_')) {
            const categoryName = activeFilter.replace('CAT_', '');
            return tasks.filter(t => t.category === categoryName);
        }
        return tasks;
    };
    const [categories, setCategories] = useState([
    { id: 1, name: "Học tập", color: "bg-blue-400", count: 5 },
    { id: 2, name: "Dự án", color: "bg-purple-400", count: 2 },
    { id: 3, name: "Cá nhân", color: "bg-green-400", count: 8 }
]);
    const displayTasks = getFilteredTasks();
    const handleAddCategory = (cat) => {
    const newCat = {
        id: Date.now(),
        ...cat,
        key: cat.name,
        count: 0
    };
    setCategories([...categories, newCat]);
};
    const handleAddTask = (task) => {
        const newTask = {
            id: Date.now(),
            ...task
        };
        setTasks(prev => [...prev, newTask]);
        setIsModalOpen(false);
    };

    const ViewStrategies = {
        GRID: <GridView tasks={tasks} onTaskClick={(task) => setSelectedTask(task)}/>,
        LIST: <ListView tasks={tasks} />,
        CALENDAR: <CalendarView tasks={tasks}/>
    };

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar
                isCollapsed={isCollapsed}
                toggleSidebar={() => setIsCollapsed(!isCollapsed)}
                onOpenModal={() => setIsModalOpen(true)}
                activeFilter={activeFilter} // Truyền mục đang chọn
                onFilterChange={setActiveFilter} // Truyền hàm đổi bộ lọc
                categories={categories} // Dùng state thay vì biến cứng trong Sidebar
                onOpenCategoryModal={() => setIsCatModalOpen(true)}
            />

            <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-50">
                <Toolbar
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                    onSearch={(k) => console.log(k)}
                    onOpenFilter={() => setIsFilterOpen(true)} // Truyền hàm mở Filter
                />

                <div className="flex-1 p-6 overflow-y-auto">
                    {ViewStrategies[viewMode]}
                </div>
            </main>

            {/* Các thành phần Modal và Panel */}
            <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAddTask}
            />
            
            <FilterPanel 
                isOpen={isFilterOpen}
                onClose={() => setIsFilterOpen(false)}
                filters={filters}
                setFilters={setFilters}
            />

            <TaskDetailPanel
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
            />
            <CategoryModal 
                isOpen={isCatModalOpen} 
                onClose={() => setIsCatModalOpen(false)} 
                onAdd={handleAddCategory} 
            />
        </div>
    );
}

export default WorkspacePage;