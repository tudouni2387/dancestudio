import React, { useRef, useState } from 'react';
import { API_BASE } from '../lib/api';

export type UploadKind = 'avatar' | 'video_cover' | 'course_cover';

interface CommonUploaderProps {
  /** 上传类型：头像 / 视频封面 / 课程封面 */
  kind: UploadKind;
  /** 后端上传接口路径（相对 API_BASE），默认走 /api/images/upload */
  endpoint?: string;
  /** 额外表单字段，例如 userId、videoId 等 */
  extraFormData?: Record<string, string | number>;
  /** 上传成功回调，返回文件访问 URL */
  onUploaded?: (url: string) => void;
  /** 可选标题 */
  label?: string;
}

const KIND_TO_TYPE: Record<UploadKind, string> = {
  avatar: 'avatar',
  video_cover: 'video_cover',
  course_cover: 'course_cover',
};

const CommonUploader: React.FC<CommonUploaderProps> = ({
  kind,
  endpoint = '/api/images/upload',
  extraFormData,
  onUploaded,
  label,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [error, setError] = useState('');

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError('');
    setUploadedUrl('');
  };

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError('请先选择文件');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    // 通用图片上传接口需要 type 字段
    if (endpoint === '/api/images/upload') {
      formData.append('type', KIND_TO_TYPE[kind]);
    }

    if (extraFormData) {
      Object.entries(extraFormData).forEach(([k, v]) => {
        formData.append(k, String(v));
      });
    }

    setUploading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (data as any).message;
        throw new Error(msg || `上传失败（${res.status}）`);
      }

      // 统一从 data.url 读取访问链接；头像接口也返回 url
      const url = (data as any).url || (data as any).avatarUrl;
      if (!url) {
        throw new Error('上传成功，但未返回文件 URL');
      }

      setUploadedUrl(url);
      onUploaded?.(url);
    } catch (e: any) {
      setError(e.message || '上传失败，请稍后重试');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1 text-xs text-[#1d0c13]">
      {label && <div className="font-bold mb-1">{label}</div>}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handlePickFile}
          className="px-3 py-1.5 rounded-lg border border-[#eacdd9] bg-[#fcf8fa] hover:bg-[#f4e6ec] font-medium"
        >
          选择文件
        </button>
        <span className="text-[#a1456d] truncate max-w-[200px]">
          {fileName || '未选择文件'}
        </span>
        <button
          type="button"
          onClick={handleUpload}
          disabled={uploading}
          className="px-3 py-1.5 rounded-lg bg-[#ff80b7] text-white font-bold disabled:opacity-60"
        >
          {uploading ? '上传中...' : '上传'}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {uploadedUrl && (
        <div className="text-emerald-600 break-all">
          上传成功：
          <a href={uploadedUrl} target="_blank" rel="noreferrer" className="underline">
            {uploadedUrl}
          </a>
        </div>
      )}

      {error && <div className="text-red-500">{error}</div>}
    </div>
  );
};

export default CommonUploader;

