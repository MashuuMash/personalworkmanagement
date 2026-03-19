import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, ListChecks, CalendarClock, BarChart3, Tags, Cloud } from "lucide-react";

export default function ReminderLandingPage() {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();

  const highlights = [
    {
      icon: <User size={32} />,
      title: "Quản lý tài khoản cá nhân",
      desc: "Đăng ký, đăng nhập và quản lý thông tin cá nhân như tên, email và ảnh đại diện. Hệ thống lưu trạng thái đăng nhập cho các lần sử dụng sau.",
    },
    {
      icon: <ListChecks size={32} />,
      title: "Quản lý công việc",
      desc: "Tạo, chỉnh sửa, cập nhật và xóa công việc với thông tin như tên công việc, mô tả, thời hạn hoàn thành và mức độ ưu tiên.",
    },
    {
      icon: <Tags size={32} />,
      title: "Phân loại công việc",
      desc: "Sắp xếp công việc theo danh mục hoặc nhãn (tag). Hỗ trợ tìm kiếm và lọc công việc theo nhiều tiêu chí khác nhau.",
    },
    {
      icon: <CalendarClock size={32} />,
      title: "Lập lịch và nhắc nhở",
      desc: "Hiển thị công việc theo lịch ngày, tuần hoặc tháng và thiết lập nhắc nhở trước thời hạn hoàn thành.",
    },
    {
      icon: <BarChart3 size={32} />,
      title: "Theo dõi tiến độ",
      desc: "Theo dõi trạng thái công việc (chưa làm, đang làm, hoàn thành) và thống kê hiệu suất làm việc theo thời gian.",
    },
    {
      icon: <Cloud size={32} />,
      title: "Đồng bộ và lưu trữ",
      desc: "Lưu lịch sử công việc và đồng bộ dữ liệu lên cloud. Hỗ trợ nhập hoặc xuất dữ liệu CSV / Excel.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-800">
      {/* HEADER */}
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-blue-600">TaskFlow</h1>
          <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition">
            Đăng nhập
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-bold text-blue-600 mb-6">
          Hệ thống quản lý công việc cá nhân
        </h2>
        <p className="max-w-2xl mx-auto text-gray-600 text-lg">
          Ứng dụng giúp bạn tổ chức công việc, theo dõi tiến độ và nhận nhắc
          nhở thông minh để hoàn thành nhiệm vụ đúng thời hạn.
        </p>

        <div className="mt-10 flex justify-center">
          <button onClick={() => navigate('/login')} className="bg-blue-600 text-white px-10 py-3 rounded-xl hover:bg-blue-700 transition">
            Đăng nhập
          </button>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h3 className="text-3xl font-semibold text-center text-blue-600 mb-12">
          Các chức năng nổi bật
        </h3>

        {/* 2 rows × 3 columns */}
        <div className="grid md:grid-cols-3 gap-8">
          {highlights.map((f, i) => (
            <div
              key={i}
              onClick={() => setActive(i)}
              className={`p-6 rounded-xl border cursor-pointer transition ${
                active === i
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 hover:border-blue-400"
              }`}
            >
              <div className="text-blue-600 mb-4">{f.icon}</div>
              <h4 className="text-lg font-semibold mb-2">{f.title}</h4>
              <p className="text-gray-600 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 text-white text-center py-16">
        <h3 className="text-3xl font-semibold mb-4">
          Bắt đầu quản lý công việc của bạn ngay hôm nay
        </h3>
        <button onClick={() => navigate('/login')} className="bg-white text-blue-600 px-10 py-3 rounded-xl font-medium hover:bg-gray-100 transition">
          Đăng nhập
        </button>
      </section>

      {/* FOOTER */}
      <footer className="text-center py-6 text-gray-500 text-sm">
        © {new Date().getFullYear()} TaskFlow
      </footer>
    </div>
  );
}
