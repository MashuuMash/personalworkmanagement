import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/modules/workspace/Sidebar";
import Toolbar from "../../components/modules/workspace/Toolbar";
import GridView from "../../components/modules/workspace/views/GridView";
import ListView from "../../components/modules/workspace/views/ListView";
import CalendarView from "../../components/modules/workspace/views/CalendarView";
import TaskModal from "../../components/modules/task/TaskModal";
import TaskDetailPanel from "../../components/modules/task/TaskDetailPanel";
import FilterPanel from "../../components/modules/workspace/FilterPanel"; // Import FilterPanel
import CategoryModal from "../../components/modules/workspace/CategoryModal";

const WorkspacePage = () => {
    const navigate = useNavigate();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [viewMode, setViewMode] = useState('GRID');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCatModalOpen, setIsCatModalOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false); // State quản lý FilterPanel
    const [selectedTask, setSelectedTask] = useState(null);
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [filters, setFilters] = useState({});
    const [tasks, setTasks] = useState([]);

    const handleLogout = async () => {
        try {
            await fetch("/api/logout", {
                method: "POST",
                credentials: "include",
            });
        } catch (error) {
            console.error("Logout error", error);
        }
        navigate("/");
    };

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await fetch("/api/me", {
                    method: "GET",
                    credentials: "include",
                });
                if (!res.ok) {
                    navigate("/");
                    return;
                }
            } catch (err) {
                navigate("/");
            }
        };
        checkAuth();

        const fetchTasks = async () => {
            try {
                const response = await fetch("/api/tasks/test-alice", { credentials: 'include' });
                if (response.status === 401) {
                    navigate("/");
                    return;
                }
                if (!response.ok) {
                    throw new Error("Không thể kết nối đến server");
                }
                const data = await response.json();
                setTasks(data);
            } catch (error) {
                console.error("Lỗi khi lấy dữ liệu:", error);
            }
        };

        fetchTasks();
    }, [navigate]);

    const FilterStrategies = {
    ALL: (tasks) => tasks,
    IMPORTANT: (tasks) => tasks.filter(t => t.priority === 'HIGH'),
    TODAY: (tasks) => {
        const today = new Date().toLocaleDateString('vi-VN');
        return tasks.filter(t => new Date(t.deadline).toLocaleDateString('vi-VN') === today);
    },
    COMPLETED: (tasks) => tasks.filter(t => t.status === 'DONE'),
    // Strategy cho Category
    CATEGORY: (tasks, categoryName) => tasks.filter(t => t.category === categoryName)
};

const getFilteredTasks = () => {
    if (activeFilter.startsWith('CAT_')) {
        const catName = activeFilter.replace('CAT_', '');
        return FilterStrategies.CATEGORY(tasks, catName);
    }

    const strategy = FilterStrategies[activeFilter] || FilterStrategies.ALL;
    return strategy(tasks);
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
    const handleMoveToNextStep = async (taskId) => {
    try {
        const response = await fetch(`http://localhost:8080/api/tasks/${taskId}/next`, {
            method: 'PUT',
            credentials: 'include',
        });
        if (response.ok) {
            const updatedTask = await response.json();
            // Cập nhật lại state tasks để giao diện thay đổi ngay lập tức
            setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
            setSelectedTask(updatedTask); // Cập nhật panel chi tiết
        }
    } catch (error) {
        console.error("Lỗi khi chuyển trạng thái:", error);
    }
};
const handleImportExcel = async (file) => {
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("http://localhost:8080/api/tasks/import", {
                method: "POST",                credentials: 'include',                body: formData
            });
            if (response.ok) {
                const newTasks = await response.json();
                // 2. Cập nhật danh sách Task ngay lập tức
                setTasks(prev => [...prev, ...newTasks]); 
                alert("Nhập dữ liệu thành công!");
            }
        } catch (error) {
            console.error("Lỗi Adapter khi import:", error);
        }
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
                onLogout={handleLogout}
            />

            <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-50">
                <Toolbar
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                    onSearch={(k) => console.log(k)}
                    onOpenFilter={() => setIsFilterOpen(true)} // Truyền hàm mở Filter
                    onImportData={handleImportExcel}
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
                onComplete={() => handleMoveToNextStep(selectedTask.id)}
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