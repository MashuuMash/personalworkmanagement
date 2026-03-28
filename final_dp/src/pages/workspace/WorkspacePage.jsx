import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Toaster, toast } from 'react-hot-toast';
import Sidebar from "../../components/modules/workspace/Sidebar";
import Toolbar from "../../components/modules/workspace/Toolbar";
import GridView from "../../components/modules/workspace/views/GridView";
import ListView from "../../components/modules/workspace/views/ListView";
import CalendarView from "../../components/modules/workspace/views/CalendarView";
import TaskModal from "../../components/modules/task/TaskModal";
import TaskDetailPanel from "../../components/modules/task/TaskDetailPanel";
import FilterPanel from "../../components/modules/workspace/FilterPanel";
import CategoryModal from "../../components/modules/workspace/CategoryModal";
import WelcomeModal from "../../components/modules/workspace/WelcomeModal";
import TaskProcessChart from "../../components/modules/task/TaskProcessChart";
import ManageCategoriesModal from "../../components/modules/workspace/ManageCategoriesModal";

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
    const [isManageCatModalOpen, setIsManageCatModalOpen] = useState(false);
    const [catToEdit, setCatToEdit] = useState(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState({});
    const [tasks, setTasks] = useState([]);
    const [theme, setTheme] = useState('light');
    const [categories, setCategories] = useState([]);
    const [refreshDetail, setRefreshDetail] = useState(0);
    const [allTaskData, setAllTaskData] = useState([]);
    const [user, setUser] = useState(null);
    const [isWelcomeOpen, setIsWelcomeOpen] = useState(false);
    const [hasShownWelcome, setHasShownWelcome] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);

    // Cờ hiệu để xác định chế độ lọc: true = Smart Filter (BE), false = Quick Filter (FE)
    const [isSmartFiltering, setIsSmartFiltering] = useState(false);


    // 1. Quản lý Theme (Sáng/Tối)
    useEffect(() => {
        const fetchThemeConfig = async () => {
            try {
                const res = await fetch("http://localhost:8080/api/config", { credentials: 'include' });
                if (res.ok) {
                    const data = await res.json();
                    const isDark = data.theme === 'DARK';
                    setIsDarkMode(isDark);
                    if (isDark) document.documentElement.classList.add('dark');
                    else document.documentElement.classList.remove('dark');
                }
            } catch (error) {
                console.error("Lỗi lấy theme:", error);
            }
        };
        fetchThemeConfig();
    }, []);

    const handleToggleTheme = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/config/toggle-theme", {
                method: 'PUT',
                credentials: 'include'
            });
            if (res.ok) {
                const updated = await res.json();
                const isDark = updated.theme === 'DARK';
                setIsDarkMode(isDark);
                if (isDark) document.documentElement.classList.add('dark');
                else document.documentElement.classList.remove('dark');
                toast.success(`Đã chuyển sang chế độ ${isDark ? 'Tối' : 'Sáng'}`);
            }
        } catch (error) {
            toast.error("Không thể thay đổi giao diện");
        }
    };
    // 2. Fetch dữ liệu Task từ Backend
    useEffect(() => {
        const initWorkspace = async () => {
            try {
                const authRes = await fetch("http://localhost:8080/api/me", { credentials: 'include' });
                if (!authRes.ok) {
                    navigate("/login");
                    return;
                }

                const profileRes = await fetch("http://localhost:8080/api/profile", { credentials: 'include' });
                if (profileRes.ok) {
                    const userData = await profileRes.json();
                    setUser(userData);
                }

                // THAY THẾ ĐOẠN LẤY TASK CŨ BẰNG HÀM FETCH ĐẦY ĐỦ
                await fetchTasks();
                await fetchCategories();
            } catch (error) {
                console.error("Lỗi khởi tạo:", error);
            }
        };
        initWorkspace();
    }, [navigate]);

    const fetchCategories = async () => {
        try {
            const catRes = await fetch("http://localhost:8080/api/categories", { credentials: 'include', headers: { 'Cache-Control': 'no-cache' } });
            if (catRes.ok) {
                const catData = await catRes.json();
                setCategories(catData);
            }
        } catch (error) {
            console.error("Lỗi tải danh mục:", error);
        }
    };

    // 3. Logic Lọc sidebar
    const SidebarStrategies = {
        ALL: (ts) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            return ts.filter(t => {
                const isDone = t.status === 'DONE';
                const isOverdue = t.deadline && new Date(t.deadline) < today;

                // Chỉ giữ lại những task CHƯA xong VÀ CHƯA quá hạn
                return !isDone && !isOverdue;
            });
        },

        COMPLETED: (ts) => ts.filter(t => t.status === 'DONE'),

        TODAY: (ts) => {
            const today = new Date().toLocaleDateString('en-CA');
            return ts.filter(t => t.status !== 'DONE' && t.deadline === today);
        },

        IMPORTANT: (ts) => {
            const today = new Date();
            const nextWeek = new Date();
            nextWeek.setDate(today.getDate() + 7);
            return ts.filter(t => {
                if (t.status === 'DONE') return false;
                const d = new Date(t.deadline);
                return t.priority === 'HIGH' || (d >= today && d <= nextWeek);
            });
        },
        OVERDUE: (ts) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Đặt về 0h để so sánh chính xác ngày
            return ts.filter(t =>
                t.status !== 'DONE' &&
                t.deadline &&
                new Date(t.deadline) < today
            );
        },

        CATEGORY: (ts, catId) => ts.filter(t => t.status !== 'DONE' && String(t.categoryId) === String(catId))
    };

    // 3. Logic hiển thị Task (đã tối ưu)
    const getDisplayTasks = () => {
        let result = [...tasks];

        // Nếu đang ở chế độ lọc thông minh, bỏ qua hoàn toàn logic của Sidebar.
        // Chỉ áp dụng tìm kiếm trên kết quả đã được server trả về.
        if (isSmartFiltering) {
            if (searchQuery) {
                return result.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
            }
            return result;
        }

        // Nếu ở chế độ lọc thường (mặc định), áp dụng logic của Sidebar.
        const sidebarFilterStrategy = activeFilter.startsWith('CAT_')
            ? (ts) => SidebarStrategies.CATEGORY(ts, activeFilter.replace('CAT_', ''))
            : (SidebarStrategies[activeFilter] || SidebarStrategies.ALL);
        result = sidebarFilterStrategy(result);

        // Cuối cùng, luôn áp dụng bộ lọc tìm kiếm.
        if (searchQuery) {
            return result.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
        }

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
            setAllTaskData(prev => [...prev, newTask]);
            setIsModalOpen(false);
            fetchCategories();
        }
    };

    const performDelete = async (taskId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/tasks/${taskId}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            if (response.ok) {
                setTasks(prev => prev.filter(t => t.id !== taskId));
                setAllTaskData(prev => prev.filter(t => t.id !== taskId));
                setSelectedTask(null); 
                toast.success("Đã xóa công việc thành công!");
                fetchCategories();
            } else {
                toast.error("Không thể xóa công việc này.");
            }
        } catch (error) {
            console.error("Lỗi xóa task:", error);
            toast.error("Đã xảy ra lỗi hệ thống.");
        }
    };

    // Hàm chính được gọi từ giao diện
    const handleDeleteTask = (taskId) => {
        toast((t) => (
            <div className="flex flex-col gap-3 min-w-62.5">
                <div className="flex items-center gap-2 text-red-600">
                    <span className="font-bold text-sm">Xác nhận xóa?</span>
                </div>
                <p className="text-xs text-gray-500">
                    Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa không?
                </p>
                <div className="flex gap-2 justify-end mt-2">
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        onClick={() => {
                            toast.dismiss(t.id);
                            performDelete(taskId);
                        }}
                        className="px-4 py-1.5 text-xs font-bold bg-red-500 text-white hover:bg-red-600 rounded-xl shadow-lg shadow-red-100 transition-all active:scale-95"
                    >
                        Đồng ý xóa
                    </button>
                </div>
            </div>
        ), {
            duration: 6000,
            style: {
                borderRadius: '16px',
                background: '#fff',
                color: '#333',
                padding: '16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            },
        });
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
                setAllTaskData(prev => prev.map(t => t.id === taskId ? updatedTask : t));

                // QUAN TRỌNG: Cập nhật lại task đang xem và kích hoạt làm mới lịch sử
                setSelectedTask(updatedTask);
                setRefreshDetail(prev => prev + 1);

                setIsModalOpen(false);
                setTaskToEdit(null);
                fetchCategories();
            }
        } catch (error) {
            console.error("Lỗi cập nhật task:", error);
        }
    };
    const handleOpenEdit = (task) => {
        setTaskToEdit(task); 
        setIsModalOpen(true); 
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
                setAllTaskData(prev => prev.map(t => t.id === taskId ? updatedTask : t));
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
                await fetchTasks(activeFilter);
                await fetchCategories();

                toast.success("Đã hoàn tác thao tác vừa rồi", {
                    duration: 3000
                });
                setRefreshDetail(prev => prev + 1);
            } else {
                toast.error("Không còn thao tác nào để hoàn tác");
            }
        } catch (error) {
            console.error("Lỗi Undo:", error);
            toast.error("Lỗi kết nối máy chủ");
        }
    };

    const handleRestoreTask = async (taskId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/tasks/${taskId}/restore`, {
                method: 'PUT',
                credentials: 'include',
            });

            if (response.ok) {
                const restoredTask = await response.json(); // Nhận task đã xóa deadline từ BE

                // Cập nhật UI
                setTasks(prev => prev.filter(t => t.id !== taskId));
                setAllTaskData(prev => prev.filter(t => t.id !== taskId));

                // Mở Modal Edit ngay lập tức
                handleOpenEdit(restoredTask);

                // Thông báo nhắc nhở
                toast.success("Đã khôi phục thành công! Vui lòng đặt hạn chót mới.", {
                    duration: 4000,
                });
                fetchCategories();
            }
        } catch (error) {
            console.error("Lỗi khi khôi phục task:", error);
            toast.error("Đã xảy ra lỗi kết nối.");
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

    const fetchTasks = async () => {
        // Đánh dấu đây là chế độ lọc thường (lấy data gốc)
        setIsSmartFiltering(false);

        try {
            const taskRes = await fetch("http://localhost:8080/api/tasks/me", { credentials: 'include', headers: { 'Cache-Control': 'no-cache' } });
            const completedRes = await fetch("http://localhost:8080/api/tasks/completed", { credentials: 'include', headers: { 'Cache-Control': 'no-cache' } });

            if (taskRes.ok && completedRes.ok) {
                const pendingData = await taskRes.json();
                const completedData = await completedRes.json();
                const allTasks = [...pendingData, ...completedData];
                setTasks(allTasks);
                setAllTaskData(allTasks);
                setRefreshDetail(prev => prev + 1);
            }
        } catch (error) {
            console.error("Lỗi tải danh sách task:", error);
        }
    };

    const fetchFilteredTasks = async (filterDto) => {
        try {
            const res = await fetch("http://localhost:8080/api/tasks/filter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(filterDto),
                credentials: 'include'
            });
            if (res.ok) {
                const data = await res.json();

                setTasks(data);
                setRefreshDetail(prev => prev + 1);

                setIsSmartFiltering(true);
                setActiveFilter('CUSTOM');
                toast.success("Đã áp dụng bộ lọc thông minh!");
            } else {
                toast.error("Lỗi khi áp dụng bộ lọc");
            }
        } catch (error) {
            console.error("Lỗi lọc task:", error);
            toast.error("Đã xảy ra lỗi kết nối.");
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
                toast.success("Nhập dữ liệu thành công!");
                // Gọi hàm fetchTasks và fetchCategories để cập nhật lại danh sách trên giao diện
                await fetchCategories();
                await fetchTasks();
            } else {
                console.error("Server trả về lỗi:", res.status);
            }
        } catch (error) {
            console.error("Lỗi kết nối:", error);
        }
    };
    // Xem xét xoá useEffect phụ thuộc vào [activeFilter] để filter chạy trên client.
    // Loại bỏ việc gọi API lặp lại làm ghi đè state mâu thuẫn do response cache.
    // (Đã xoá)

    useEffect(() => {
        if (allTaskData.length > 0 && !hasShownWelcome) {

            const today = new Date();
            const nextWeek = new Date();
            nextWeek.setDate(today.getDate() + 7);

            const importantCount = allTaskData.filter(t => {
                const d = new Date(t.deadline);
                const isNearDeadline = d >= today && d <= nextWeek;
                return t.status !== 'DONE' && (t.priority === 'HIGH' || isNearDeadline);
            }).length;

            // 3. Nếu có task thì hiện Modal
            if (importantCount > 0) {
                setIsWelcomeOpen(true);
                setHasShownWelcome(true);
            }
        }
    }, [allTaskData, hasShownWelcome])

    const importantCount = SidebarStrategies.IMPORTANT(allTaskData).length;

    // Cấu hình CTRL + z cho undo
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                handleUndo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleUndo]);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth <= 768) {
                setIsCollapsed(true);
            } else {
                setIsCollapsed(false);
            }
        };
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const ViewStrategies = {
        GRID: <GridView tasks={displayTasks} allTasks={allTaskData} onTaskClick={setSelectedTask} categories={categoriesWithColor} refreshTrigger={refreshDetail} onRestore={handleRestoreTask} />,
        LIST: <ListView tasks={displayTasks} onTaskClick={setSelectedTask} categories={categoriesWithColor} refreshTrigger={refreshDetail} onRestore={handleRestoreTask} />,
        CALENDAR: <CalendarView tasks={displayTasks} onTaskClick={setSelectedTask} categories={categoriesWithColor} />
    };
    return (
        <div className="flex h-screen bg-gray-100transition-colors duration-300">
            <Toaster position="top-center" reverseOrder={false} />
            <WelcomeModal
                isOpen={isWelcomeOpen}
                onClose={() => setIsWelcomeOpen(false)}
                count={importantCount}
            />
            <Sidebar
                isCollapsed={isCollapsed}
                toggleSidebar={() => setIsCollapsed(!isCollapsed)}
                onOpenModal={() => {
                    setTaskToEdit(null);
                    setIsModalOpen(true);
                }}
                activeFilter={activeFilter}
                onFilterChange={(newFilter) => {
                    setActiveFilter(newFilter);
                    // Nếu đang lọc thông minh, bấm vào Sidebar sẽ reset về lọc thường
                    if (isSmartFiltering) {
                        fetchTasks();
                    }
                }}
                categories={categoriesWithColor}
                onOpenCategoryModal={() => {
                    setCatToEdit(null);
                    setIsCatModalOpen(true);
                }}
                onOpenManageCategoryModal={() => setIsManageCatModalOpen(true)}
                onLogout={handleLogout}
                theme={theme}
                setTheme={setTheme}
                user={user}
                importantBadgeCount={importantCount}
                isDarkMode={isDarkMode}
                onToggleTheme={handleToggleTheme}
            />

            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <Toolbar
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                    onSearch={setSearchQuery}
                    onImportData={handleImport}
                    onUndo={handleUndo}
                    categories={categoriesWithColor}
                    onApplyFilter={fetchFilteredTasks}
                    onResetFilter={fetchTasks}
                />

                <div className="flex-1 p-6 overflow-y-auto">
                    <TaskProcessChart tasks={allTaskData} />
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



            <TaskDetailPanel
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
                onComplete={() => handleMoveToNextStep(selectedTask.id)}
                onDelete={handleDeleteTask}
                onEdit={handleOpenEdit}
                refreshTrigger={refreshDetail}
                onRefreshWorkspace={fetchTasks}
                categories={categoriesWithColor}
            />

            <CategoryModal
                isOpen={isCatModalOpen}
                onClose={() => setIsCatModalOpen(false)}
                onAdd={(cat) => {
                    setCategories([...categories, cat]);
                    setIsCatModalOpen(false);
                }}
                editData={catToEdit}
                onRefresh={fetchCategories}
            />
            
            <ManageCategoriesModal
                isOpen={isManageCatModalOpen}
                onClose={() => setIsManageCatModalOpen(false)}
                categories={categories}
                onRefresh={fetchCategories}
                onOpenEdit={(cat) => {
                    setCatToEdit(cat);
                    setIsCatModalOpen(true);
                    setIsManageCatModalOpen(false);
                }}
            />
        </div>
    );
};

export default WorkspacePage;