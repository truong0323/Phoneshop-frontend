import { useState } from 'react';
import { useAuth } from '../components/Providers';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiBase}/user/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        login(data.user, data.token);
        navigate('/');
      } else {
        setError(data.message === 'Invalid email or password' ? 'Email hoặc mật khẩu không chính xác' : data.message);
      }
    } catch (err) {
      setError('Đã xảy ra lỗi. Vui lòng thử lại sau.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-slate-50 p-8 rounded-3xl border border-slate-200">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 text-white">
            <LogIn size={32} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-800">Đăng nhập</h1>
          <p className="text-slate-500 text-sm mt-2">Chào mừng bạn quay lại PhoneZ</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-2">Địa chỉ Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-600 transition-all text-slate-800"
            />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-2">Mật khẩu</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-600 transition-all text-slate-800"
            />
          </div>

          <button 
            type="submit"
            className="bg-blue-600 text-white font-bold py-4 rounded-xl mt-4 hover:bg-blue-700 hover:scale-[1.02] transition-all shadow-lg shadow-blue-600/25"
          >
            Đăng nhập
          </button>
        </form>

        <p className="text-center mt-8 text-sm text-slate-500">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="text-blue-600 font-bold hover:underline">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
}
