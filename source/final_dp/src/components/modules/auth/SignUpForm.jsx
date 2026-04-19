import { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpForm({ isSignUp, setMessage, setError, addAlert, setIsSignUp }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePassword = (value) => {
    const hasMin = value.length >= 8;
    const hasNumber = /\d/.test(value);
    const hasSpecial = /[^A-Za-z0-9]/.test(value);
    return hasMin && hasNumber && hasSpecial;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!fullName || !email || !password || !confirmPassword) {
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
    if (!validatePassword(password)) {
      const msg = 'Mật khẩu phải ít nhất 8 ký tự, có số và ký tự đặc biệt';
      setError(msg);
      addAlert({ type: 'warning', icon: 'warning-triangle', label: 'Warning', message: msg, closable: true });
      return;
    }
    if (password !== confirmPassword) {
      const msg = 'Mật khẩu không khớp';
      setError(msg);
      addAlert({ type: 'warning', icon: 'warning-triangle', label: 'Warning', message: msg, closable: true });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        const msg = data.message || 'Đăng ký thất bại';
        setError(msg);
        addAlert({ type: 'error', icon: 'error-circle', label: 'Error', message: msg, closable: true });
      } else {
        const msg = 'Đăng ký thành công, chuyển về đăng nhập...';
        setMessage(msg);
        addAlert({ type: 'success', icon: 'check-circle', label: 'Success', message: msg, closable: true });
        setTimeout(() => setIsSignUp(false), 2000);
      }
    } catch {
      const msg = 'Lỗi kết nối backend';
      setError(msg);
      addAlert({ type: 'error', icon: 'error-circle', label: 'Error', message: msg, closable: true });
    } finally {
      setLoading(false);
    }
  };

  const isMatch = password !== '' && password === confirmPassword;

  return (
    <div className={`relative md:absolute top-0 right-0 w-full md:w-1/2 h-auto md:h-full flex flex-col justify-center items-center px-6 md:px-12 py-12 md:py-16 transition-all duration-700 ease-in-out ${isSignUp ? 'flex' : 'hidden md:flex md:translate-x-full md:opacity-0 md:pointer-events-none'}`}>
      <div className="w-full max-w-md space-y-5 text-gray-800 dark:text-gray-100">
        <h2 className="text-3xl font-bold mb-6">Create Account</h2>
        <p className="mb-6 text-gray-500 dark:text-gray-400">Enter your details below</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="w-full rounded-lg px-5 py-3 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg px-5 py-3 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-lg px-5 py-3 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm Password" className="w-full rounded-lg px-5 py-3 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          {!isMatch && confirmPassword !== '' && <p className="text-red-500 text-sm">Passwords do not match</p>}
          <button type="submit" disabled={loading || !isMatch} className="w-full rounded-full py-3 font-semibold mt-4 transition-all duration-300 bg-gradient-to-r from-emerald-500 to-lime-400 text-white hover:scale-105 disabled:opacity-60">{loading ? 'Đang đăng ký...' : 'Sign Up'}</button>
        </form>
      </div>
    </div>
  );
}
