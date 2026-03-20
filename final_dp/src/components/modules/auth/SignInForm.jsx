import { useState } from 'react';
import SocialIcons from './SocialIcons';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInForm({ isSignUp, setMessage, setError, addAlert, navigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email || !password) {
      const msg = 'Thiếu dữ liệu nhập';
      setError(msg);
      addAlert({ type: 'warning', icon: 'warning-triangle', label: 'Warning', message: msg, closable: true });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      const msg = 'Email không hợp lệ';
      setError(msg);
      addAlert({ type: 'warning', icon: 'warning-triangle', label: 'Warning', message: msg, closable: true });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        const msg = data.message || 'Sai email hoặc mật khẩu';
        setError(msg);
        addAlert({ type: 'error', icon: 'error-circle', label: 'Error', message: msg, closable: true });
      } else {
        const successMessage = 'Đăng nhập thành công';
        setMessage(successMessage);
        addAlert({ type: 'success', icon: 'check-circle', label: 'Success', message: successMessage, closable: true });
        setTimeout(() => navigate('/workspace'), 900);
      }
    } catch {
      const msg = 'Lỗi kết nối backend';
      setError(msg);
      addAlert({ type: 'error', icon: 'error-circle', label: 'Error', message: msg, closable: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`relative md:absolute top-0 left-0 pt-6 w-full md:w-1/2 h-auto md:h-full flex items-center justify-center px-6 md:px-12 transition-all duration-700 ease-in-out ${isSignUp ? 'hidden md:flex md:-translate-x-full md:opacity-0 md:pointer-events-none' : 'flex'}`}>
      <div className="w-full max-w-md space-y-5 text-gray-800 dark:text-gray-100">
        <h2 className="text-3xl font-bold mb-6">Sign In</h2>
        <p className="mb-6 text-gray-500 dark:text-gray-400">Enter your details below</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg px-5 py-3 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-lg px-5 py-3 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <button type="submit" disabled={loading} className="w-full rounded-full py-3 font-semibold mt-4 transition-all duration-300 bg-gradient-to-r from-blue-500 to-cyan-400 text-white hover:scale-105 disabled:opacity-60">{loading ? 'Đang đăng nhập...' : 'Sign In'}</button>
        </form>
        <a href="#" className="text-sm inline-block text-blue-500 dark:text-cyan-400 hover:underline">Forgot password?</a>
        <p className="text-sm mt-6 text-gray-600 dark:text-gray-400">Or connect with</p>
        <SocialIcons />
      </div>
    </div>
  );
}
