import React, { useEffect, useState } from 'react';
import { Heart, MessageSquare, Trash2, X } from 'lucide-react';
import { API_BASE } from '../lib/api';

interface VideoVaultProps {
  onNavigateToUpload: () => void;
  userId?: string | null;
}

interface Video {
  id: number;
  title: string;
  category: string;
  videoUrl: string;
  thumbnailUrl?: string;
  userId?: number | null;
  createdAt: string;
  likes: number;
  comments: number;
}

const VideoVaultNew: React.FC<VideoVaultProps> = ({ onNavigateToUpload, userId }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/api/videos`);
        if (!res.ok) throw new Error('加载视频失败');
        const data: Video[] = await res.json();
        setVideos(data);
      } catch (e: any) {
        setError(e.message || '加载视频失败');
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  const handleDeleteVideo = async (id: number) => {
    const confirmed = window.confirm('确定要删除这条视频吗？删除后无法恢复。');
    if (!confirmed) return;

    try {
      setDeletingId(id);
      const res = await fetch(`${API_BASE}/api/videos/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({} as any));
        throw new Error((data as any).message || `删除失败（${res.status}）`);
      }
      setVideos((prev) => prev.filter((v) => v.id !== id));
    } catch (e: any) {
      alert(e?.message || '删除失败，请稍后重试');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-10 animate-in zoom-in-95 duration-500">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-10 px-4">
        <h1 className="text-[#1d0c13] text-[32px] font-bold">视频档案库</h1>
        <button
          onClick={onNavigateToUpload}
          className="bg-[#ff80b7] text-white px-8 py-2.5 rounded-xl font-bold shadow-lg transition-all hover:scale-[1.03] active:scale-95"
        >
          上传作品
        </button>
      </div>

      {error && <div className="px-4 mb-4 text-red-500 text-sm">{error}</div>}
      {loading && <div className="px-4 mb-4 text-[#a1456d] text-sm">正在加载视频...</div>}
      {videos.length === 0 && !loading && !error && (
        <div className="px-4 py-20 text-center text-[#a1456d]">暂无视频，快来上传第一个作品吧！</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4">
        {videos.map((vid) => {
          const date = new Date(vid.createdAt);
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const dateStr = `${date.getFullYear()}-${month}-${day}`;
          const coverUrl = vid.thumbnailUrl || '';

          const isLegacyUnowned = vid.userId == null;
          const canDelete = !!userId && (isLegacyUnowned || String(vid.userId) === String(userId));
          const isDeleting = deletingId === vid.id;

          return (
            <div key={vid.id} className="flex flex-col gap-3 group">
              <div
                className={`relative w-full aspect-square rounded-2xl border border-[#eacdd9] shadow-sm overflow-hidden cursor-pointer ${
                  coverUrl ? 'bg-cover bg-center' : 'bg-[#f4e6ec]'
                }`}
                style={coverUrl ? { backgroundImage: `url("${coverUrl}")` } : undefined}
                onClick={() => setPlayingUrl(vid.videoUrl)}
              >
                {canDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isDeleting) handleDeleteVideo(vid.id);
                    }}
                    className="absolute top-2 right-2 z-10 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-xs text-white hover:bg-black/70"
                  >
                    <Trash2 size={14} />
                    <span>{isDeleting ? '删除中...' : '删除'}</span>
                  </button>
                )}

                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <div className="size-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256">
                      <path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.75a16,16,0,0,1-16.2.3,15.86,15.86,0,0,1-8.12-13.81V40.24a15.86,15.86,0,0,1,8.12-13.81,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"></path>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="px-1">
                <h3 className="text-[#1d0c13] text-lg font-bold">舞蹈视频 - {vid.title}</h3>
                <div className="flex items-center gap-3 mt-1 text-sm font-medium text-[#a1456d]">
                  <span>{dateStr}</span>
                  <span className="flex items-center gap-1">
                    <Heart size={14} fill="currentColor" /> {vid.likes}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare size={14} /> {vid.comments}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {playingUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="relative w-full max-w-3xl mx-4 bg-black rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setPlayingUrl(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-1 text-white hover:bg-black"
            >
              <X size={20} />
            </button>
            <video src={playingUrl} controls autoPlay className="w-full h-full max-h-[80vh] bg-black" />
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoVaultNew;

import React, { useEffect, useState } from 'react';
import { Heart, MessageSquare, Trash2, X } from 'lucide-react';
import { API_BASE } from '../lib/api';

interface VideoVaultProps {
  onNavigateToUpload: () => void;
  userId?: string | null;
}

interface Video {
  id: number;
  title: string;
  category: string;
  videoUrl: string;
  thumbnailUrl?: string;
  userId?: number | null;
  createdAt: string;
  likes: number;
  comments: number;
}

const VideoVaultNew: React.FC<VideoVaultProps> = ({ onNavigateToUpload, userId }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/api/videos`);
        if (!res.ok) throw new Error('加载视频失败');
        const data: Video[] = await res.json();
        setVideos(data);
      } catch (e: any) {
        setError(e.message || '加载视频失败');
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  const handleDeleteVideo = async (id: number) => {
    const confirmed = window.confirm('确定要删除这条视频吗？删除后无法恢复。');
    if (!confirmed) return;

    try {
      setDeletingId(id);
      const res = await fetch(`${API_BASE}/api/videos/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({} as any));
        throw new Error((data as any).message || `删除失败（${res.status}）`);
      }
      setVideos((prev) => prev.filter((v) => v.id !== id));
    } catch (e: any) {
      alert(e?.message || '删除失败，请稍后重试');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-10 animate-in zoom-in-95 duration-500">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-10 px-4">
        <h1 className="text-[#1d0c13] text-[32px] font-bold">视频档案库</h1>
        <button
          onClick={onNavigateToUpload}
          className="bg-[#ff80b7] text-white px-8 py-2.5 rounded-xl font-bold shadow-lg transition-all hover:scale-[1.03] active:scale-95"
        >
          上传作品
        </button>
      </div>

      {error && <div className="px-4 mb-4 text-red-500 text-sm">{error}</div>}
      {loading && <div className="px-4 mb-4 text-[#a1456d] text-sm">正在加载视频...</div>}
      {videos.length === 0 && !loading && !error && (
        <div className="px-4 py-20 text-center text-[#a1456d]">暂无视频，快来上传第一个作品吧！</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4">
        {videos.map((vid) => {
          const date = new Date(vid.createdAt);
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const dateStr = `${date.getFullYear()}-${month}-${day}`;
          const coverUrl = vid.thumbnailUrl || '';

          // 兼容历史数据：早期视频可能没有写入 userId（null/undefined），此时也允许登录用户删除
          const isLegacyUnowned = vid.userId == null;
          const canDelete = !!userId && (isLegacyUnowned || String(vid.userId) === String(userId));
          const isDeleting = deletingId === vid.id;

          return (
            <div key={vid.id} className="flex flex-col gap-3 group">
              <div
                className={`relative w-full aspect-square rounded-2xl border border-[#eacdd9] shadow-sm overflow-hidden cursor-pointer ${
                  coverUrl ? 'bg-cover bg-center' : 'bg-[#f4e6ec]'
                }`}
                style={coverUrl ? { backgroundImage: `url("${coverUrl}")` } : undefined}
                onClick={() => setPlayingUrl(vid.videoUrl)}
              >
                {canDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isDeleting) handleDeleteVideo(vid.id);
                    }}
                    className="absolute top-2 right-2 z-10 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-xs text-white hover:bg-black/70"
                  >
                    <Trash2 size={14} />
                    <span>{isDeleting ? '删除中...' : '删除'}</span>
                  </button>
                )}

                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <div className="size-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256">
                      <path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.75a16,16,0,0,1-16.2.3,15.86,15.86,0,0,1-8.12-13.81V40.24a15.86,15.86,0,0,1,8.12-13.81,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"></path>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="px-1">
                <h3 className="text-[#1d0c13] text-lg font-bold">舞蹈视频 - {vid.title}</h3>
                <div className="flex items-center gap-3 mt-1 text-sm font-medium text-[#a1456d]">
                  <span>{dateStr}</span>
                  <span className="flex items-center gap-1">
                    <Heart size={14} fill="currentColor" /> {vid.likes}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare size={14} /> {vid.comments}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {playingUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="relative w-full max-w-3xl mx-4 bg-black rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setPlayingUrl(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-1 text-white hover:bg-black"
            >
              <X size={20} />
            </button>
            <video src={playingUrl} controls autoPlay className="w-full h-full max-h-[80vh] bg-black" />
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoVaultNew;

