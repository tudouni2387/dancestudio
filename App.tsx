import React, { useState, useEffect } from 'react';
import { AppTab } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AdminUserManagement from './components/AdminUserManagement';
import AdminCourseManagement from './components/AdminCourseManagement';
import Booking from './components/Booking';
import Profile from './components/Profile';
import VideoVault from './components/VideoVault';
import CheckIn from './components/CheckIn';
import UploadVideo from './components/UploadVideo';
import Navbar from './components/Navbar';
import RoomPositionSelection from './components/RoomPositionSelection';

const TOKEN_KEY = 'cypher_token';
const ROLE_KEY = 'cypher_role';
const USERNAME_KEY = 'cypher_username';
const NAME_KEY = 'cypher_name';
const USER_ID_KEY = 'cypher_user_id';
const AVATAR_KEY = 'cypher_avatar';

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [role, setRole] = useState<string | null>(() => localStorage.getItem(ROLE_KEY));
  const [username, setUsername] = useState<string | null>(() => localStorage.getItem(USERNAME_KEY));
  const [name, setName] = useState<string | null>(() => localStorage.getItem(NAME_KEY));
  const [userId, setUserId] = useState<string | null>(() => localStorage.getItem(USER_ID_KEY));
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => localStorage.getItem(AVATAR_KEY));
  const [currentTab, setCurrentTab] = useState<AppTab>(AppTab.BOOKING);
  const [roomBookingId, setRoomBookingId] = useState<number | null>(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ROLE_KEY);
      localStorage.removeItem(USERNAME_KEY);
      localStorage.removeItem(NAME_KEY);
      localStorage.removeItem(USER_ID_KEY);
      localStorage.removeItem(AVATAR_KEY);
    }
  }, [token]);

  const handleLoginSuccess = (t: string, r: string, u: string, n: string, uid?: number, av?: string) => {
    setToken(t);
    setRole(r);
    setUsername(u);
    setName(n);
    setUserId(uid != null ? String(uid) : null);
    setAvatarUrl(av || null);
    localStorage.setItem(TOKEN_KEY, t);
    localStorage.setItem(ROLE_KEY, r);
    localStorage.setItem(USERNAME_KEY, u);
    localStorage.setItem(NAME_KEY, n);
    if (uid != null) localStorage.setItem(USER_ID_KEY, String(uid));
    if (av) localStorage.setItem(AVATAR_KEY, av);
    setCurrentTab(r === 'ADMIN' ? AppTab.DASHBOARD : AppTab.BOOKING);
  };

  const handleLogout = () => {
    setToken(null);
    setRole(null);
    setUsername(null);
    setName(null);
    setUserId(null);
    setAvatarUrl(null);
    setCurrentTab(AppTab.BOOKING);
  };

  const renderContent = () => {
    const isAdminTab = currentTab === AppTab.DASHBOARD || currentTab === AppTab.ADMIN_USERS || currentTab === AppTab.ADMIN_COURSES;
    if (role !== 'ADMIN' && isAdminTab) {
      return <Booking />;
    }
    switch (currentTab) {
      case AppTab.DASHBOARD:
        return <Dashboard />;
      case AppTab.ADMIN_USERS:
        return <AdminUserManagement token={token} />;
      case AppTab.ADMIN_COURSES:
        return <AdminCourseManagement token={token} />;
      case AppTab.BOOKING:
        return <Booking />;
      case AppTab.PROFILE:
        return <Profile token={token} userId={userId} name={name} avatarUrl={avatarUrl} onAvatarChange={setAvatarUrl} onNavigateToVault={() => setCurrentTab(AppTab.VAULT)} />;
      case AppTab.VAULT:
        return <VideoVault onNavigateToUpload={() => setCurrentTab(AppTab.UPLOAD)} userId={userId} />;
      case AppTab.CHECKIN:
        return (
          <CheckIn
            onCheckInSuccess={(bookingId) => {
              setRoomBookingId(bookingId);
              setCurrentTab(AppTab.ROOM);
            }}
          />
        );
      case AppTab.UPLOAD:
        return <UploadVideo onBack={() => setCurrentTab(AppTab.VAULT)} userId={userId} token={token} />;
      case AppTab.ROOM:
        return (
          <RoomPositionSelection
            bookingId={roomBookingId}
            onBack={() => {
              setCurrentTab(AppTab.CHECKIN);
            }}
          />
        );
      default:
        return <Booking />;
    }
  };

  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-[#fcf8fa] group/design-root overflow-x-hidden" style={{ fontFamily: '"Space Grotesk", "Noto Sans", sans-serif' }}>
      <div className="layout-container flex h-full grow flex-col">
        <Navbar
          currentTab={currentTab}
          onTabChange={(tab) => setCurrentTab(tab)}
          role={role}
          username={username}
          name={name}
          avatarUrl={avatarUrl}
          onLogout={handleLogout}
        />
        <main className="flex-1">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
