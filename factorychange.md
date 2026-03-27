# Cấu trúc Factory Method Được Áp Dụng Trong Hệ Thống

## 1. Product
- **Lớp đại diện:** `Task.java`
- **Giải thích:** `Task` đóng vai trò là Product gốc, định nghĩa đầy đủ các trường dữ liệu (Schema mapping với MongoDB) và những phương thức mà một công việc (hành vi) cần có (như `nextState()`, getters/setters cho `title`, `deadline`, `status`...). Nó định hình bộ khung chung cho bất cứ sản phẩm công việc nào.

## 2. ConcreteProduct
- **Lớp đại diện:** `SimpleTask.java`
- **Giải thích:** Đây là lớp kế thừa trực tiếp từ `Task`. Nó là một sản phẩm cụ thể thực tế được sinh ra bởi Factory, đại diện cho những công việc phổ thông. Bằng việc phân tách `SimpleTask` ra khỏi `Task`, hệ thống thỏa mãn yêu cầu quy định chia tách rõ ràng theo chuẩn 4 phần, cho phép dễ dàng bổ sung `UrgentTask` hay `ReportTask` (nếu cần ở tương lai) kế thừa từ `Task`.

## 3. Creator
- **Lớp đại diện:** `TaskFactory.java` (Interface)
- **Giải thích:** Đây là một `interface` khai báo hành vi tạo trừu tượng: phương thức `createTask(...)`. Client (những lớp đứng ngoài đóng vai trò yêu cầu đối tượng như `AddTaskCommand` hay `SpreadsheetTaskAdapter`) sẽ chỉ giao tiếp thông qua interface này mà không cần quan tâm bên trong hệ thống tạo ra object Task nào. Việc này đảm bảo tính "Dependency Inversion".

## 4. ConcreteCreator
- **Lớp đại diện:** `DefaultTaskFactory.java`
- **Giải thích:** Lớp hiện thực của `Creator` (`implements TaskFactory`). Nó là thực thể chứa logic sản xuất thực sự, ghi đè `createTask(...)`, ở đây nó gọi `new SimpleTask()` khởi tạo và gắn các giá trị mặc định cho `ConcreteProduct`.

### Sơ đồ luồng hoạt động
Việc gọi Factory Method trong hệ thống hiện tại diễn ra như sau:
1. Client cần gửi yêu cầu khởi tạo công việc -> Nhờ Spring DI cung cấp công cụ `TaskFactory` (interface).
2. `TaskFactory` ủy thác lời gọi cho `DefaultTaskFactory` (do Spring nạp implementation hiện có).
3. `DefaultTaskFactory` tạo mới ra 1 object kiểu `SimpleTask` (ConcreteProduct), cập nhật `status = TODO` và trả nó về dưới vỏ bọc cha là `Task` (Product).
4. Code bên Client lưu object này qua `TaskRepository`.

**Kết luận:** Chuyển đổi mã nguồn hệ thống hoàn toàn khớp với sơ đồ cấu trúc của **Factory Method Pattern**, mở rộng linh hoạt theo chiều ngang (Open/Closed Principle) theo đúng lý thuyết thiết kế mẫu.
