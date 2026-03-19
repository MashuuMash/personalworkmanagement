import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 via-cyan-500 to-indigo-700 text-white p-4">
      <div className="max-w-2xl w-full rounded-2xl bg-white/10 border border-white/20 p-8 backdrop-blur">
        <h1 className="text-4xl font-bold mb-3">Trang chính sau khi đăng nhập thành công</h1>
        <p className="mb-5 text-slate-100">Chúc mừng! Bạn đã đăng nhập vào ứng dụng với bảo mật BCrypt và token fake.</p>
        <Link to="/login" className="inline-block rounded-full bg-white text-blue-700 px-5 py-2 font-semibold hover:opacity-90 transition">Đăng xuất</Link>
      </div>
    </div>
  );
}
