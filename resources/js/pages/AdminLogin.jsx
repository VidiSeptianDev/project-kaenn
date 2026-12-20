import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    api.post('/admin/login', { email, password })
      .then(res => {
        localStorage.setItem('kaenn_admin_token', res.data.token);
        navigate('/admin');
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Login failed. Check credentials.');
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="min-h-[calc(100dvh-116px)] flex items-center justify-center bg-white px-6">
      <div className="w-full max-w-[420px] border border-[#E5E7EB] p-8 rounded-md bg-white flex flex-col gap-6 shadow-[0_6px_16px_rgba(0,0,0,0.04)]">
        <div>
          <img src="/kaenn-logo-dark.png" alt="Project Kaenn" className="h-20 w-auto object-contain" />
          <p className="font-mono text-[10px] tracking-widest text-[#5A6160]">PROJECT KAENN / OPS AUTH</p>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Admin Sign In</h1>
          <p className="text-xs text-[#5A6160] mt-1">Protected access for vault operators.</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] tracking-widest text-[#5A6160]">ADMIN EMAIL</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="px-4 py-3 border border-[#E5E7EB] rounded focus:border-[#1A1A1A]/40 outline-none text-sm transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] tracking-widest text-[#5A6160]">PASSWORD</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="px-4 py-3 border border-[#E5E7EB] rounded focus:border-[#1A1A1A]/40 outline-none text-sm transition-colors"
            />
          </div>

          {error && <p className="text-xs text-primary">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-black text-white font-mono text-[12px] font-medium tracking-wide rounded hover:bg-[#333] active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:active:scale-100"
          >
            {loading ? 'Authenticating…' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-[#E5E7EB] pt-4 flex items-center justify-between">
          <Link to="/" className="font-mono text-[11px] text-[#5A6160] hover:text-black transition-colors duration-200">&larr; Return to Home</Link>
          <span className="font-mono text-[10px] text-[#5A6160]">v2.0.1</span>
        </div>
      </div>
    </div>
  );
}
