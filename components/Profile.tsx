import React, { useState, useEffect, useRef } from 'react';
import { Music, Calendar, Upload, ExternalLink, Trash2 } from 'lucide-react';
import { API_BASE } from '../lib/api';

interface ProfileProps {
  token: string | null;
  userId: string | null;
  name: string | null;
  avatarUrl: string | null;
  onAvatarChange: (url: string) => void;
  onNavigateToVault?: () => void;
}

interface Video {
  id: number;
  title: string;
  category: string;
  videoUrl: string;
  thumbnailUrl?: string;
  createdAt: string;
}

const Profile: React.FC<ProfileProps> = ({ token, userId, name, avatarUrl, onAvatarChange, onNavigateToVault }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!userId) return;
    const fetchMyVideos = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/videos?userId=${userId}`);
        if (res.ok) {
          const data = await res.json();
          setVideos(data);
        }
      } catch {
        setVideos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMyVideos();
  }, [userId]);

  const handleDeleteVideo = async (id: number) => {
    const confirmed = window.confirm('确定要删除这条作品视频吗？删除后无法恢复。');
    if (!confirmed) return;

    try {
      setDeletingId(id);
      const res = await fetch(`${API_BASE}/api/videos/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok && res.status !== 204) {
        throw new Error('删除失败');
      }
      setVideos((prev) => prev.filter((v) => v.id !== id));
    } catch (e) {
      alert('删除失败，请稍后重试');
    } finally {
      setDeletingId(null);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_BASE}/api/users/me/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json().catch(() => ({} as any));
      if (!res.ok) {
        console.error('avatar upload failed', data);
        return;
      }
      const url = (data as any).avatarUrl || (data as any).url;
      if (url) onAvatarChange(url);
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const normalizeCategory = (c: string | undefined | null) => {
    // 后端 category 可能是 HIPHOP/JAZZ 这类；转成统一大写，方便匹配
    return (c || '').trim().toUpperCase();
  };

  const categoryCounts = videos.reduce<Record<string, number>>((acc, v) => {
    const key = normalizeCategory(v.category);
    if (!key) return acc;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  // 勋章定义：只改“联动”，不动你原来的勋章风格；并新增 Jazz 对应 JAZZ 类别
  const badgeDefs = [
    { key: 'HIPHOP', label: 'Hip Hop' },
    { key: 'POPPING', label: 'Popping' },
    { key: 'LOCKING', label: 'Locking' },
    { key: 'BREAKING', label: 'Breaking' },
    { key: 'HOUSE', label: 'House' },
    { key: 'JAZZ', label: 'Jazz' },
  ] as const;

  return (
    <div className="max-w-[960px] mx-auto px-4 py-10 animate-in slide-in-from-right duration-500">
      <div className="flex flex-col items-center gap-6 mb-12">
        <div className="relative group">
          <div
            className="size-32 rounded-full border-4 border-[#ff80b7] bg-cover bg-center shadow-xl bg-[#f4e6ec]"
            style={avatarUrl ? { backgroundImage: `url("${avatarUrl}")` } : undefined}
          />
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            disabled={uploadingAvatar}
            className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Upload size={24} className="text-white" />
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarUpload}
          />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#1d0c13]">{name || '舞者'}</h1>
          <p className="text-[#a1456d] font-medium text-lg mt-1">我的作品</p>
        </div>
      </div>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-[#1d0c13] mb-4 px-2">舞种技能勋章</h2>
        <div className="flex flex-wrap gap-3 px-2">
          {badgeDefs.map((bd) => {
            const count = categoryCounts[bd.key] || 0;
            const achieved = count > 0; // 默认“达到=上传>=1”
            return (
              <div
                key={bd.key}
                className={`flex h-10 items-center gap-2 rounded-xl pl-3 pr-4 shadow-sm border transition-colors ${
                  achieved
                    ? 'bg-[#ff80b7] text-white border-[#ff80b7]'
                    : 'bg-[#f4e6ec] text-[#1d0c13] border-[#eacdd9]/50'
                }`}
              >
                <div className={achieved ? 'text-white' : 'text-[#a1456d]'}>
                  <Music size={18} />
                </div>
                <span className={`text-sm font-bold ${achieved ? 'text-white' : 'text-[#1d0c13]'}`}>
                  {bd.label}
                </span>
                {achieved && (
                  <span className="text-xs font-bold text-white/90">
                    已上传{count}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between px-2 mb-4">
          <h2 className="text-2xl font-bold text-[#1d0c13]">我的作品</h2>
          {onNavigateToVault && (
            <button
              onClick={onNavigateToVault}
              className="flex items-center gap-1.5 text-sm font-bold text-[#a1456d] hover:text-[#ff80b7] transition-colors"
            >
              前往视频库
              <ExternalLink size={16} />
            </button>
          )}
        </div>
        {loading ? (
          <p className="text-[#a1456d] px-2">加载中...</p>
        ) : videos.length === 0 ? (
          <div className="text-center py-12 px-2">
            <p className="text-[#a1456d] mb-3">暂无作品，去视频库上传吧～</p>
            {onNavigateToVault && (
              <button
                onClick={onNavigateToVault}
                className="px-6 py-2.5 bg-[#ff80b7] text-white rounded-xl font-bold shadow-md hover:bg-[#ff80b7]/90 transition-colors"
              >
                去上传作品
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 px-2">
            {videos.map(v => {
              const cover = v.thumbnailUrl || '';
              const isDeleting = deletingId === v.id;
              return (
                <div
                  key={v.id}
                  className={`relative aspect-square rounded-2xl border border-[#eacdd9] shadow-sm transition-all hover:scale-[1.03] cursor-pointer overflow-hidden ${cover ? 'bg-cover bg-center' : 'bg-[#f4e6ec]'}`}
                  style={cover ? { backgroundImage: `url("${cover}")` } : undefined}
                  onClick={() => window.open(v.videoUrl, '_blank')}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isDeleting) {
                        handleDeleteVideo(v.id);
                      }
                    }}
                    className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-xs text-white hover:bg-black/70"
                  >
                    <Trash2 size={14} />
                    <span>{isDeleting ? '删除中...' : '删除'}</span>
                  </button>
                  <div className="absolute inset-0 flex items-end p-3 bg-gradient-to-t from-black/60 to-transparent">
                    <span className="text-white font-bold text-sm truncate">{v.title}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Profile;

