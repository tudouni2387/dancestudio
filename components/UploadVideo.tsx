
import React, { useState, useRef } from 'react';
import { ArrowLeft, Upload, Film, CheckCircle2, X, ImagePlus } from 'lucide-react';

import { API_BASE } from '../lib/api';

interface UploadVideoProps {
  onBack: () => void;
  userId?: string | null;
  token?: string | null;
}

const UploadVideo: React.FC<UploadVideoProps> = ({ onBack, userId, token }) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('HIPHOP');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>('');
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCoverFile(f);
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const startUpload = async () => {
    if (!file || !title) return;
    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      // 使用后端代理上传，后端会把视频转存到 Cloudinary 云盘
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      formData.append('category', category);
      if (userId) formData.append('userId', userId);
      if (coverFile) formData.append('cover', coverFile);  // 封面文件随视频一起上传，后端自动处理

      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setProgress(percent);
        }
      });

      await new Promise<void>((resolve, reject) => {
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            try {
              const err = xhr.responseText ? JSON.parse(xhr.responseText) : {};
              reject(new Error(err.message || (xhr.status === 413 ? '文件过大，请压缩后重试（最大 500MB）' : '上传失败')));
            } catch {
              reject(new Error(xhr.status === 413 ? '文件过大，请压缩后重试（最大 500MB）' : '上传失败'));
            }
          }
        });
        xhr.addEventListener('error', () => reject(new Error('网络错误，请检查后端是否启动')));
        xhr.open('POST', `${API_BASE}/api/videos/upload`);
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
      });

      setCompleted(true);
    } catch (e: any) {
      setError(e.message || '上传失败，请重试');
      setUploading(false);
      setProgress(0);
    }
  };

  const reset = () => {
    setFile(null);
    setCoverFile(null);
    setCoverPreview('');
    setTitle('');
    setCompleted(false);
    setProgress(0);
  };

  return (
    <div className="max-w-[800px] mx-auto px-4 py-10 animate-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-[#a1456d] font-bold mb-6 hover:text-[#ff80b7] transition-colors"
      >
        <ArrowLeft size={20} />
        返回视频库
      </button>

      <div className="bg-white rounded-[32px] border border-[#eacdd9] shadow-xl p-8 md:p-12">
        <h1 className="text-[#1d0c13] text-3xl font-bold mb-8">上传你的作品</h1>

        {!completed ? (
          <div className="space-y-8">
            {/* Upload Area */}
            {!file ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-video border-4 border-dashed border-[#f4e6ec] rounded-[24px] flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-[#ff80b7]/50 hover:bg-[#fcf8fa] transition-all group"
              >
                <div className="size-20 rounded-full bg-[#f4e6ec] flex items-center justify-center text-[#ff80b7] group-hover:scale-110 transition-transform">
                  <Upload size={32} />
                </div>
                <div className="text-center">
                  <p className="text-[#1d0c13] text-lg font-bold">点击或拖拽视频到此处</p>
                  <p className="text-[#a1456d] text-sm">支持 MP4, MOV, AVI (最大 500MB)</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="video/*" 
                  className="hidden" 
                />
              </div>
            ) : (
              <div className="w-full p-6 bg-[#fcf8fa] rounded-2xl border border-[#eacdd9] flex items-center gap-4 relative">
                <div className="size-16 rounded-xl bg-[#ff80b7]/10 flex items-center justify-center text-[#ff80b7]">
                  <Film size={32} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#1d0c13] font-bold truncate">{file.name}</p>
                  <p className="text-[#a1456d] text-sm">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
                {!uploading && (
                  <button onClick={reset} className="p-2 text-[#a1456d] hover:bg-[#f4e6ec] rounded-full transition-colors">
                    <X size={20} />
                  </button>
                )}
              </div>
            )}

            {/* 视频封面：直接选择文件，随视频一起上传 */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#1d0c13] ml-1">视频封面（可选）</label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#eacdd9] bg-[#fcf8fa] hover:bg-[#f4e6ec] font-medium text-sm text-[#1d0c13] transition-colors"
                >
                  <ImagePlus size={18} className="text-[#a1456d]" />
                  {coverFile ? '更换封面' : '选择封面图片'}
                </button>
                {coverFile && (
                  <span className="text-sm text-[#a1456d] truncate max-w-[200px]">{coverFile.name}</span>
                )}
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverChange}
                />
              </div>
              {coverPreview && (
                <div className="relative w-40 aspect-video rounded-xl overflow-hidden border border-[#eacdd9]">
                  <img src={coverPreview} alt="封面预览" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setCoverFile(null); setCoverPreview(''); }}
                    className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white hover:bg-black/70"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-[#1d0c13] ml-1">作品标题</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="给你的舞蹈起个名字..."
                  className="h-12 px-4 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] focus:border-transparent outline-none transition-all"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-[#1d0c13] ml-1">舞种分类</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-12 px-4 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] focus:border-transparent outline-none transition-all bg-white"
                >
                  <option value="HIPHOP">HIPHOP</option>
                  <option value="BREAKING">BREAKING</option>
                  <option value="POPPING">POPPING</option>
                  <option value="JAZZ">JAZZ</option>
                  <option value="KPOP">KPOP</option>
                  <option value="AFRO">AFRO</option>
                </select>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                {error}
              </div>
            )}

            {/* Progress Bar */}
            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-bold text-[#1d0c13]">
                  <span>正在上传到 Cloudinary 云盘...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-3 bg-[#f4e6ec] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#ff80b7] transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            <button 
              disabled={!file || !title || uploading}
              onClick={startUpload}
              className={`w-full h-14 rounded-2xl font-bold text-lg transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2 ${
                !file || !title || uploading
                ? 'bg-[#f4e6ec] text-[#a1456d] cursor-not-allowed shadow-none'
                : 'bg-[#ff80b7] text-white hover:bg-[#ff80b7]/90'
              }`}
            >
              {uploading ? '上传中...' : '确认发布'}
            </button>
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center text-center animate-in zoom-in-95 duration-500">
            <div className="size-24 rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-bold text-[#1d0c13] mb-2">上传成功！</h2>
            <p className="text-[#a1456d] mb-8">你的作品 "{title}" 已成功发布到档案库。</p>
            <div className="flex gap-4">
              <button 
                onClick={reset}
                className="px-8 py-3 rounded-xl border border-[#eacdd9] font-bold text-[#1d0c13] hover:bg-[#fcf8fa] transition-colors"
              >
                继续上传
              </button>
              <button 
                onClick={onBack}
                className="px-8 py-3 rounded-xl bg-[#ff80b7] text-white font-bold shadow-md hover:bg-[#ff80b7]/90 transition-colors"
              >
                查看我的作品
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadVideo;
