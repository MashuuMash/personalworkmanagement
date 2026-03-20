import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/me", {
          method: "GET",
          credentials: "include",
        });
        if (!res.ok) {
          navigate("/");
          return;
        }
        setLoading(false);
      } catch (error) {
        navigate("/");
      }
    };
    checkAuth();
  }, [navigate]);

  const handleLogout = async () => {
    await fetch("http://localhost:8080/api/logout", {
      method: "POST",
      credentials: "include",
    });
    navigate("/");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang kiểm tra phiên...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 via-cyan-500 to-indigo-700 text-white p-4">
      <div className="max-w-2xl w-full rounded-2xl bg-white/10 border border-white/20 p-8 backdrop-blur">
        <h1 className="text-4xl font-bold mb-3">Trang chính sau khi đăng nhập thành công</h1>
        <p className="mb-5 text-slate-100">Bạn đã đăng nhập thành công và đang dùng JWT cookie.</p>
        <button onClick={handleLogout} className="rounded-full bg-white text-blue-700 px-5 py-2 font-semibold hover:opacity-90 transition">Đăng xuất</button>
      </div>
    </div>
  );
}
