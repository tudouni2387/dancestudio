import React, { useState, useEffect } from 'react';
import { UserPlus, Users } from 'lucide-react';

import { API_BASE } from '../lib/api';

interface AdminUserManagementProps {
  token: string | null;
}

interface UserItem {
  id: number;
  username: string;
  name: string;
  role: string;
}

const AdminUserManagement: React.FC<AdminUserManagementProps> = ({ token }) => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('USER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchUsers = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch {
      setError('加载用户列表失败');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !username || !password) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username, password, name: name || username, role }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { message?: string }).message || '添加用户失败');
      }
      setSuccess('用户添加成功');
      setUsername('');
      setPassword('');
      setName('');
      fetchUsers();
    } catch (e: any) {
      setError(e.message || '添加用户失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-bold text-[#1d0c13] flex items-center gap-2">
        <Users size={24} />
        用户管理
      </h2>

      {/* 新增用户表单 */}
      <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
        <h3 className="text-lg font-bold text-[#1d0c13] mb-4 flex items-center gap-2">
          <UserPlus size={20} />
          新增用户
        </h3>
        <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">用户名</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              placeholder="必填"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              placeholder="必填"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">昵称</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              placeholder="可选"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">角色</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none bg-white"
            >
              <option value="USER">普通用户</option>
              <option value="ADMIN">管理员</option>
            </select>
          </div>
          <div className="md:col-span-2 lg:col-span-4">
            {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
            {success && <p className="text-emerald-600 text-sm mb-2">{success}</p>}
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-[#ff80b7] text-white rounded-xl font-bold hover:bg-[#ff80b7]/90 disabled:opacity-70"
            >
              {loading ? '添加中...' : '添加用户'}
            </button>
          </div>
        </form>
      </div>

      {/* 用户列表 */}
      <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
        <h3 className="text-lg font-bold text-[#1d0c13] mb-4">用户列表</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#eacdd9]">
                <th className="text-left py-3 text-[#1d0c13] font-bold">ID</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">用户名</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">昵称</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">角色</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[#f4e6ec]">
                  <td className="py-3 text-[#a1456d]">{u.id}</td>
                  <td className="py-3 text-[#1d0c13]">{u.username}</td>
                  <td className="py-3 text-[#1d0c13]">{u.name || '-'}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-lg text-xs font-bold ${u.role === 'ADMIN' ? 'bg-[#ff80b7]/20 text-[#a1456d]' : 'bg-[#f4e6ec] text-[#1d0c13]'}`}>
                      {u.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUserManagement;
