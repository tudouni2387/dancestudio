import React from 'react';
import { AppTab } from '../types';
import { Bell, LogOut } from 'lucide-react';

interface NavbarProps {
  currentTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  role: string | null;
  username: string | null;
  name: string | null;
  avatarUrl?: string | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentTab, onTabChange, role, username, name, avatarUrl, onLogout }) => {
  const isAdmin = role === 'ADMIN';

  const navItems = isAdmin
    ? [
        { id: AppTab.DASHBOARD, label: '仪表盘' },
        { id: AppTab.ADMIN_USERS, label: '用户管理' },
        { id: AppTab.ADMIN_COURSES, label: '课程管理' },
        { id: AppTab.BOOKING, label: '课程' },
        { id: AppTab.VAULT, label: '视频库' },
        { id: AppTab.PROFILE, label: '我的' },
        { id: AppTab.CHECKIN, label: '签到' },
      ]
    : [
        { id: AppTab.BOOKING, label: '课程' },
        { id: AppTab.VAULT, label: '视频库' },
        { id: AppTab.PROFILE, label: '我的' },
        { id: AppTab.CHECKIN, label: '签到' },
      ];

  const defaultTab = isAdmin ? AppTab.DASHBOARD : AppTab.BOOKING;

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#f4e6ec] px-10 py-3 bg-white sticky top-0 z-50">
      <div className="flex items-center gap-4 text-[#1d0c13] cursor-pointer" onClick={() => onTabChange(defaultTab)}>
        <div className="size-6">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M24 18.4228L42 11.475V34.3663C42 34.7796 41.7457 35.1504 41.3601 35.2992L24 42V18.4228Z"
              fill="currentColor"
            ></path>
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M24 8.18819L33.4123 11.574L24 15.2071L14.5877 11.574L24 8.18819ZM9 15.8487L21 20.4805V37.6263L9 32.9945V15.8487ZM27 37.6263V20.4805L39 15.8487V32.9945L27 37.6263ZM25.354 2.29885C24.4788 1.98402 23.5212 1.98402 22.646 2.29885L4.98454 8.65208C3.7939 9.08038 3 10.2097 3 11.475V34.3663C3 36.0196 4.01719 37.5026 5.55962 38.098L22.9197 44.7987C23.6149 45.0671 24.3851 45.0671 25.0803 44.7987L42.4404 38.098C43.9828 37.5026 45 36.0196 45 34.3663V11.475C45 10.2097 44.2061 9.08038 43.0155 8.65208L25.354 2.29885Z"
              fill="currentColor"
            ></path>
          </svg>
        </div>
        <h2 className="text-[#1d0c13] text-lg font-bold leading-tight tracking-[-0.015em]">Cypher Board</h2>
      </div>
      <div className="flex flex-1 justify-end gap-8">
        <nav className="flex items-center gap-9">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`text-sm font-medium leading-normal transition-colors ${
                currentTab === item.id ? 'text-[#ff80b7] font-bold' : 'text-[#1d0c13] hover:text-[#ff80b7]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <span className="text-sm text-[#a1456d] hidden sm:inline">{name || username}</span>
          {isAdmin && (
            <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-[#ff80b7]/20 text-[#a1456d]">管理员</span>
          )}
          <button className="flex items-center justify-center rounded-lg h-10 w-10 bg-[#f4e6ec] text-[#1d0c13] transition-transform active:scale-95">
            <Bell size={20} />
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[#a1456d] hover:bg-[#f4e6ec] transition-colors"
          >
            <LogOut size={18} />
            退出
          </button>
          <div
            className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-[#ff80b7] bg-[#f4e6ec]"
            style={avatarUrl ? { backgroundImage: `url("${avatarUrl}")` } : undefined}
          ></div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
