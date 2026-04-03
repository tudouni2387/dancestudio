import React, { useState } from 'react';
import { Lock, User, Shield } from 'lucide-react';
import { API_BASE } from '../lib/api';

interface LoginProps {
  onLoginSuccess: (token: string, role: string, username: string, name: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg = (data as { message?: string }).message;
        if (import.meta.env.DEV) {
          console.debug('[Login] 请求失败', { status: res.status, url: res.url, body: data });
        }
        const hint = res.status === 401 ? ' 若确认账号密码正确，请重启后端服务后再试。' : '';
        throw new Error((msg || '用户名或密码错误') + hint);
      }
      
      // 如果是管理员模式，验证角色
      if (isAdminMode && data.role !== 'ADMIN') {
        throw new Error('此账号不是管理员');
      }

      onLoginSuccess(data.token, data.role, data.username, data.name || data.username, data.userId, data.avatarUrl);
    } catch (e: any) {
      const msg = e.message || '登录失败，请稍后重试';
      setError(msg.includes('fetch') || msg.includes('Network') ? '无法连接后端，请确认后端已启动 (http://localhost:8080)' : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#fcf8fa] to-[#f4e6ec] px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[32px] border border-[#eacdd9] shadow-xl p-8 md:p-12">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="size-16 mb-4">
              <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M24 18.4228L42 11.475V34.3663C42 34.7796 41.7457 35.1504 41.3601 35.2992L24 42V18.4228Z"
                  fill="#ff80b7"
                ></path>
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M24 8.18819L33.4123 11.574L24 15.2071L14.5877 11.574L24 8.18819ZM9 15.8487L21 20.4805V37.6263L9 32.9945V15.8487ZM27 37.6263V20.4805L39 15.8487V32.9945L27 37.6263ZM25.354 2.29885C24.4788 1.98402 23.5212 1.98402 22.646 2.29885L4.98454 8.65208C3.7939 9.08038 3 10.2097 3 11.475V34.3663C3 36.0196 4.01719 37.5026 5.55962 38.098L22.9197 44.7987C23.6149 45.0671 24.3851 45.0671 25.0803 44.7987L42.4404 38.098C43.9828 37.5026 45 36.0196 45 34.3663V11.475C45 10.2097 44.2061 9.08038 43.0155 8.65208L25.354 2.29885Z"
                  fill="#ff80b7"
                ></path>
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-[#1d0c13]">Cypher Board</h1>
            <p className="text-[#a1456d] text-sm mt-2">舞室管理系统</p>
          </div>

          {/* Admin Secret Entry */}
          {!isAdminMode && (
            <div className="mb-6 p-4 bg-[#fcf8fa] rounded-xl border border-[#eacdd9]">
              <button
                onClick={() => setIsAdminMode(true)}
                className="w-full flex items-center justify-center gap-2 text-[#a1456d] hover:text-[#ff80b7] transition-colors text-sm font-medium"
              >
                <Shield size={16} />
                <span>管理员私密入口</span>
              </button>
            </div>
          )}

          {isAdminMode && (
            <div className="mb-6 p-4 bg-[#fff5f9] rounded-xl border-2 border-[#ff80b7]">
              <div className="flex items-center gap-2 text-[#ff80b7] font-bold text-sm mb-2">
                <Shield size={16} />
                <span>管理员模式</span>
              </div>
              <p className="text-[#a1456d] text-xs">请输入管理员账号登录</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-[#1d0c13] mb-2">用户名</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#a1456d]" size={20} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="w-full h-12 pl-12 pr-4 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] focus:border-transparent outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#1d0c13] mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#a1456d]" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full h-12 pl-12 pr-4 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] focus:border-transparent outline-none transition-all"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full h-14 rounded-2xl font-bold text-lg transition-all shadow-lg active:scale-[0.98] ${
                loading
                  ? 'bg-[#f4e6ec] text-[#a1456d] cursor-not-allowed'
                  : 'bg-[#ff80b7] text-white hover:bg-[#ff80b7]/90'
              }`}
            >
              {loading ? '登录中...' : isAdminMode ? '管理员登录' : '登录'}
            </button>
          </form>

          {/* Test Accounts Hint */}
          <div className="mt-6 p-4 bg-[#fcf8fa] rounded-xl border border-[#eacdd9]">
            <p className="text-xs text-[#a1456d] text-center">
              <strong>测试账号：</strong><br />
              管理员：admin / admin123<br />
              普通用户：user / user123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
