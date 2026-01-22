# TTK-PersonalWorkManagement
TTK-PERSONALWORKMANAGEMENT/           <-- THƯ MỤC GỐC (Root)
│
├── final_backend/                    <-- PHẦN BACKEND (Spring Boot - Java)
│   ├── pom.xml                       # Quản lý thư viện (MongoDB, Web...)
│   ├── src/
│   │   └── main/
│   │       ├── resources/
│   │       │   └── application.properties  # Cấu hình kết nối MongoDB
│   │       └── java/
│   │           └── com/
│   │               └── nhomttk/
│   │                   └── personalworkmanagement/  # PACKAGE CHÍNH
│   │                       ├── PersonalworkmanagementApplication.java
│   │                       │
│   │                       ├── config/          # (Mem 3) Cấu hình Cors, Security
│   │                       ├── controller/      # (All) Nơi nhận API từ Frontend
│   │                       ├── model/           # (All) File Task.java, User.java
│   │                       ├── repository/      # (All) Giao tiếp Database
│   │                       ├── service/         # (All) Logic nghiệp vụ chính
│   │                       └── utils/           # (Mem 3) Hàm tiện ích (Response)
│
└── final_dp/                         <-- PHẦN FRONTEND (ReactJS - Vite)
    ├── package.json                  # Quản lý thư viện (Axios, Router...)
    ├── vite.config.js
    ├── src/
    │   ├── main.jsx                  # File khởi chạy React
    │   ├── App.jsx                   # Định tuyến (Router)
    │   │
    │   ├── services/                 # (All) File gọi API sang Backend
    │   │   ├── api.js                # Cấu hình Axios gốc
    │   │   ├── authService.js
    │   │   └── taskService.js
    │   │
    │   ├── models/                   # (All) File Task.js (Đối ứng với Backend)
    │   │
    │   ├── context/                  # (Mem 3) AuthContext (Lưu đăng nhập)
    │   │
    │   ├── components/               # GIAO DIỆN NHỎ
    │   │   ├── common/               # Nút, Input dùng chung
    │   │   └── modules/              # Chia theo chức năng
    │   │       ├── auth/             # Form Login
    │   │       ├── dashboard/        # Sidebar, Navbar
    │   │       └── task/             # TaskCard, TaskList
    │   │
    │   └── pages/                    # MÀN HÌNH CHÍNH (Chia việc ở đây)
    │       ├── auth/                 # LoginPage, RegisterPage
    │       ├── dashboard/            # DashboardPage
    │       ├── system/               # ProfilePage, SettingsPage
    │       └── task/                 # CreateTaskPage, TaskDetailPage
## Author
523H0039 - Pham Nguyen Duy KHANG
523H0094 - Nguyen Quoc Thang
523H0097 - Nguyen Cong Thinh