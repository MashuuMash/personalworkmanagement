import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/modules/workspace/Sidebar";
import Toolbar from "../../components/modules/workspace/Toolbar";
import GridView from "../../components/modules/workspace/views/GridView";
import ListView from "../../components/modules/workspace/views/ListView";
import CalendarView from "../../components/modules/workspace/views/CalendarView";
import TaskModal from "../../components/modules/task/TaskModal";
import TaskDetailPanel from "../../components/modules/task/TaskDetailPanel";
import FilterPanel from "../../components/modules/workspace/FilterPanel";
import CategoryModal from "../../components/modules/workspace/CategoryModal";

const colorMap = {
    'blue': 'bg-blue-400',
    'purple': 'bg-purple-400',
    'green': 'bg-green-400',
    'yellow': 'bg-yellow-400',
    'red': 'bg-red-400',
};

const WorkspacePage = () => {
    const navigate = useNavigate();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [taskToEdit, setTaskToEdit] = useState(null);
    const [viewMode, setViewMode] = useState('GRID');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCatModalOpen, setIsCatModalOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [activeFilter, setActiveFilter] = useState('ALL'); // Filter từ Sidebar
    const [searchQuery, setSearchQuery] = useState(""); // Filter từ thanh tìm kiếm
    const [filters, setFilters] = useState({}); // Filter gộp từ FilterPanel
    const [tasks, setTasks] = useState([]);
    const [theme, setTheme] = useState('light');
    const [categories, setCategories] = useState([]);
    const [refreshDetail, setRefreshDetail] = useState(0);
    const [allTaskData, setAllTaskData] = useState([]);
    const [user, setUser] = useState(null);


    // 1. Quản lý Theme (Sáng/Tối)
    /*
    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);
    */
    // 2. Fetch dữ liệu Task từ Backend
    useEffect(() => {
        const initWorkspace = async () => {
            try {
                // Bước 1: Kiểm tra quyền truy cập trước
                const authRes = await fetch("http://localhost:8080/api/me", { credentials: 'include' });

                if (!authRes.ok) {
                    navigate("/login");
                    return;
                }

                const profileRes = await fetch("http://localhost:8080/api/profile", { credentials: 'include' });
                if (profileRes.ok) {
                    const userData = await profileRes.json();
                    setUser(userData); // Lưu { fullName, email } vào state để Sidebar dùng
                }

                // Bước 2: Nếu OK thì mới lấy task
                const taskRes = await fetch("http://localhost:8080/api/tasks/me", { credentials: 'include' });
                if (taskRes.ok) {
                    const data = await taskRes.json();
                    setTasks(data);
                    setAllTaskData(data);
                }

                // Bước 3: Lấy categories
                const catRes = await fetch("http://localhost:8080/api/categories", { credentials: 'include' });
                if (catRes.ok) {
                    const catData = await catRes.json();
                    setCategories(catData);
                }
            } catch (error) {
                console.error("Lỗi khởi tạo:", error);
                // navigate("/login"); // Chỉ mở dòng này khi chắc chắn BE đã chạy
            }
        };
        initWorkspace();
    }, [navigate]);

    // 3. Logic Lọc & Tìm kiếm (Strategy Pattern)
    const SidebarStrategies = {
        ALL: (ts) => ts,
        TODAY: (ts) => {
            const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
            return ts.filter(t => t.deadline === today);
        },
        IMPORTANT: (ts) => {
            const today = new Date();
            const nextWeek = new Date();
            nextWeek.setDate(today.getDate() + 7);
            return ts.filter(t => {
                const d = new Date(t.deadline);
                return t.priority === 'HIGH' || (d >= today && d <= nextWeek);
            });
        },
        CATEGORY: (ts, catId) => ts.filter(t => String(t.categoryId) === String(catId))
    };

    const getDisplayTasks = () => {
        let result = [...tasks];

        // Lọc theo Sidebar
        if (activeFilter.startsWith('CAT_')) {
            result = SidebarStrategies.CATEGORY(result, activeFilter.replace('CAT_', ''));
        } else {
            result = (SidebarStrategies[activeFilter] || SidebarStrategies.ALL)(result);
        }

        // Lọc theo Tìm kiếm
        if (searchQuery) {
            result = result.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        // Lọc gộp từ FilterPanel
        if (filters.status) result = result.filter(t => t.status === filters.status);
        if (filters.priority) result = result.filter(t => t.priority === filters.priority);

        return result;
    };

    // 4. Các hàm xử lý CRUD (Kết nối Backend)
    const handleAddTask = async (taskData) => {
        const response = await fetch("http://localhost:8080/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(taskData),
            credentials: 'include'
        });
        if (response.ok) {
            const newTask = await response.json();
            setTasks([...tasks, newTask]);
            setIsModalOpen(false);
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa công việc này?")) return;

        try {
            const response = await fetch(`http://localhost:8080/api/tasks/${taskId}`, {
                method: "DELETE",
                credentials: 'include'
            });
            if (response.ok) {
                setTasks(tasks.filter(t => t.id !== taskId));
                setSelectedTask(null);
            } else {
                alert("Không thể xóa task. Vui lòng thử lại!");
            }
        } catch (error) {
            console.error("Lỗi xóa task:", error);
        }
    };
    const handleUpdateTask = async (taskId, updatedData) => {
        try {
            const response = await fetch(`http://localhost:8080/api/tasks/${taskId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedData),
                credentials: 'include'
            });

            if (response.ok) {
                const updatedTask = await response.json();
                setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));

                // QUAN TRỌNG: Cập nhật lại task đang xem và kích hoạt làm mới lịch sử
                setSelectedTask(updatedTask);
                setRefreshDetail(prev => prev + 1);

                setIsModalOpen(false);
                setTaskToEdit(null);
            }
        } catch (error) {
            console.error("Lỗi cập nhật task:", error);
        }
    };
    const handleOpenEdit = (task) => {
        setTaskToEdit(task); // Đặt task vào slot chờ sửa
        setIsModalOpen(true); // Mở Modal lên
    };
    const handleMoveToNextStep = async (taskId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/tasks/${taskId}/next`, {
                method: 'PUT',
                credentials: 'include',
            });
            if (response.ok) {
                const updatedTask = await response.json();
                setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
                setSelectedTask(updatedTask);
            }
        } catch (error) {
            console.error("Lỗi khi chuyển trạng thái:", error);
        }
    };

    const handleUndo = async () => {
        try {
            const response = await fetch("http://localhost:8080/api/tasks/undo", {
                method: 'POST',
                credentials: 'include',
            });
            if (response.ok) {
                alert("Đã hoàn tác thành công!");
                fetchTasks(activeFilter); // Load lại danh sách
            }
        } catch (error) {
            console.error("Lỗi khi hoàn tác:", error);
        }
    };

    const handleRestoreTask = async (taskId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/tasks/${taskId}/restore`, {
                method: 'PUT',
                credentials: 'include',
            });
            if (response.ok) {
                // Lọc bỏ task vừa khôi phục khỏi danh sách "Đã hoàn thành" hiện tại
                setTasks(prev => prev.filter(t => t.id !== taskId));
                setRefreshDetail(prev => prev + 1);
            }
        } catch (error) {
            console.error("Lỗi khi khôi phục task:", error);
        }
    };

    const handleLogout = async () => {
        await fetch("http://localhost:8080/api/logout", { method: "POST", credentials: "include" });
        navigate("/");
    };
    const displayTasks = getDisplayTasks();

    const categoriesWithColor = categories.map(cat => ({
        ...cat,
        color: colorMap[cat.color] || 'bg-blue-400',
        count: cat.taskCount || 0
    }));

    const fetchTasks = async (filter = activeFilter) => {
        // Nếu chọn mục COMPLETED thì gọi API lấy task đã xong, ngược lại lấy task đang làm
        const endpoint = filter === 'COMPLETED'
            ? "http://localhost:8080/api/tasks/completed"
            : "http://localhost:8080/api/tasks/me";

        try {
            const taskRes = await fetch(endpoint, { credentials: 'include' });
            if (taskRes.ok) {
                const data = await taskRes.json();
                setTasks(data);
                setRefreshDetail(prev => prev + 1);
            }
        } catch (error) {
            console.error("Lỗi tải danh sách task:", error);
        }
    };
    const handleImport = async (selectedFile) => {
        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            const res = await fetch("http://localhost:8080/api/tasks/import", {
                method: "POST",
                body: formData,
                credentials: 'include' // Để gửi kèm Cookie JWT
            });

            if (res.ok) {
                const data = await res.json();
                alert("Nhập dữ liệu thành công!");
                // Gọi hàm fetchTasks để cập nhật lại danh sách trên giao diện
                if (typeof fetchTasks === 'function') fetchTasks();
            } else {
                console.error("Server trả về lỗi:", res.status);
            }
        } catch (error) {
            console.error("Lỗi kết nối:", error);
        }
    };
    useEffect(() => {
        fetchTasks(activeFilter);
    }, [activeFilter]);

    const ViewStrategies = {
        GRID: <GridView tasks={displayTasks} allTasks={tasks} onTaskClick={setSelectedTask} categories={categoriesWithColor} refreshTrigger={refreshDetail} onRestore={handleRestoreTask} />,
        LIST: <ListView tasks={displayTasks} onTaskClick={setSelectedTask} categories={categoriesWithColor} refreshTrigger={refreshDetail} onRestore={handleRestoreTask} />,
        CALENDAR: <CalendarView tasks={displayTasks} onTaskClick={setSelectedTask} categories={categoriesWithColor} />
    };
    return (
        <div className="flex h-screen bg-gray-100 transition-colors duration-300">
            <Sidebar
                isCollapsed={isCollapsed}
                toggleSidebar={() => setIsCollapsed(!isCollapsed)}
                onOpenModal={() => {
                    setTaskToEdit(null);
                    setIsModalOpen(true);
                }}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                categories={categoriesWithColor}
                onOpenCategoryModal={() => setIsCatModalOpen(true)}
                onLogout={handleLogout}
                theme={theme}
                setTheme={setTheme}
                user={user}
            />

            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <Toolbar
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                    onSearch={setSearchQuery}
                    onOpenFilter={() => setIsFilterOpen(true)}
                    onImportData={handleImport}
                />

                <div className="flex-1 p-6 overflow-y-auto">
                    {ViewStrategies[viewMode]}
                </div>
            </main>

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setTaskToEdit(null);
                }}
                onAdd={handleAddTask}
                editTask={taskToEdit}
                onUpdate={handleUpdateTask}
                categories={categoriesWithColor}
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
                onDelete={handleDeleteTask}
                onEdit={handleOpenEdit}
                refreshTrigger={refreshDetail}
                onRefreshWorkspace={fetchTasks}
            />

            <CategoryModal
                isOpen={isCatModalOpen}
                onClose={() => setIsCatModalOpen(false)}
                onAdd={(cat) => {
                    setCategories([...categories, cat]);
                    setIsCatModalOpen(false);
                }}
            />
        </div>
    );
};

export default WorkspacePage;