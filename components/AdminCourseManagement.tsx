import React, { useState, useEffect, useRef } from 'react';
import { Plus, Calendar, Trash2, ImagePlus, Upload } from 'lucide-react';

import { API_BASE } from '../lib/api';

interface AdminCourseManagementProps {
  token: string | null;
}

interface CourseItem {
  id: number;
  name: string;
  instructor: string;
  category: string;
  startTime: string;
  durationMinutes: number;
  room?: string;
  capacity?: number;
  unitPrice?: number;
  instructorShareRate?: number;
  coverImageUrl?: string;
}

const AdminCourseManagement: React.FC<AdminCourseManagementProps> = ({ token }) => {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [name, setName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [category, setCategory] = useState('HIPHOP');
  const [startTime, setStartTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [room, setRoom] = useState('');
  const [capacity, setCapacity] = useState(20);
  const [unitPrice, setUnitPrice] = useState(99);
  const [instructorShareRate, setInstructorShareRate] = useState(0.5);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState('');
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploadingCoverId, setUploadingCoverId] = useState<number | null>(null);

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/classes`);
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch {
      setError('加载课程列表失败');
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCoverFile(f);
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !instructor || !startTime) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const start = new Date(startTime);
      const isoStart = start.toISOString().slice(0, 19);

      // 先创建课程
      const res = await fetch(`${API_BASE}/api/classes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          instructor,
          category,
          startTime: isoStart,
          durationMinutes,
          room: room || null,
          capacity: capacity || null,
          unitPrice: unitPrice ?? 0,
          instructorShareRate: instructorShareRate ?? 0.5,
        }),
      });
      if (!res.ok) throw new Error('添加课程失败');
      const created = await res.json();

      // 如果选择了封面文件，自动上传
      if (coverFile && created.id) {
        const formData = new FormData();
        formData.append('file', coverFile);
        await fetch(`${API_BASE}/api/classes/${created.id}/cover`, {
          method: 'POST',
          body: formData,
        });
      }

      setSuccess('课程添加成功');
      setName('');
      setInstructor('');
      setStartTime('');
      setRoom('');
      setUnitPrice(99);
      setInstructorShareRate(0.5);
      setCoverFile(null);
      setCoverPreview('');
      fetchCourses();
    } catch (e: any) {
      setError(e.message || '添加课程失败');
    } finally {
      setLoading(false);
    }
  };

  /** 为已有课程上传/更换封面 */
  const handleUploadCoverForCourse = async (courseId: number, file: File) => {
    setUploadingCoverId(courseId);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_BASE}/api/classes/${courseId}/cover`, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('封面上传失败');
      fetchCourses();
    } catch (e: any) {
      setError(e.message || '封面上传失败');
    } finally {
      setUploadingCoverId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该课程？')) return;
    try {
      const res = await fetch(`${API_BASE}/api/classes/${id}`, { method: 'DELETE' });
      if (res.ok) fetchCourses();
    } catch {
      setError('删除失败');
    }
  };

  const formatDate = (s: string) => {
    const d = new Date(s);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-bold text-[#1d0c13] flex items-center gap-2">
        <Calendar size={24} />
        课程管理
      </h2>

      {/* 新增课程表单 */}
      <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
        <h3 className="text-lg font-bold text-[#1d0c13] mb-4 flex items-center gap-2">
          <Plus size={20} />
          新增课程
        </h3>
        <form onSubmit={handleAddCourse} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">课程名称</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              placeholder="如：HIPHOP 基础班"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">导师</label>
            <input
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">分类</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none bg-white"
            >
              <option value="HIPHOP">HIPHOP</option>
              <option value="BREAKING">BREAKING</option>
              <option value="POPPING">POPPING</option>
              <option value="JAZZ">JAZZ</option>
              <option value="KPOP">KPOP</option>
              <option value="AFRO">AFRO</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">开始时间</label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">时长(分钟)</label>
            <input
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              min={1}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">单价(元)</label>
            <input
              type="number"
              value={unitPrice}
              onChange={(e) => setUnitPrice(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              min={0}
              step={1}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">导师分成(0~1)</label>
            <input
              type="number"
              value={instructorShareRate}
              onChange={(e) => setInstructorShareRate(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              min={0}
              max={1}
              step={0.05}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">课程封面</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="flex items-center gap-1.5 h-11 px-3 rounded-xl border border-[#eacdd9] bg-[#fcf8fa] hover:bg-[#f4e6ec] text-sm font-medium text-[#1d0c13] transition-colors"
              >
                <ImagePlus size={16} className="text-[#a1456d]" />
                {coverFile ? '更换' : '选择图片'}
              </button>
              {coverFile && <span className="text-xs text-[#a1456d] truncate max-w-[120px]">{coverFile.name}</span>}
              <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverFileChange} />
            </div>
            {coverPreview && (
              <img src={coverPreview} alt="封面预览" className="mt-2 w-20 h-14 object-cover rounded-lg border border-[#eacdd9]" />
            )}
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">教室</label>
            <input
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              placeholder="如：A厅"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#1d0c13] mb-1">容量</label>
            <input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-xl border border-[#eacdd9] focus:ring-2 focus:ring-[#ff80b7] outline-none"
              min={1}
            />
          </div>
          <div className="flex items-end">
            {error && <p className="text-red-500 text-sm mr-2">{error}</p>}
            {success && <p className="text-emerald-600 text-sm mr-2">{success}</p>}
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-[#ff80b7] text-white rounded-xl font-bold hover:bg-[#ff80b7]/90 disabled:opacity-70"
            >
              {loading ? '添加中...' : '添加课程'}
            </button>
          </div>
        </form>
      </div>

      {/* 课程列表 */}
      <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
        <h3 className="text-lg font-bold text-[#1d0c13] mb-4">课程列表</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#eacdd9]">
                <th className="text-left py-3 text-[#1d0c13] font-bold">ID</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">封面</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">课程名</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">导师</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">分类</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">时间</th>
                <th className="text-left py-3 text-[#1d0c13] font-bold">操作</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id} className="border-b border-[#f4e6ec]">
                  <td className="py-3 text-[#a1456d]">{c.id}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      {c.coverImageUrl ? (
                        <img src={c.coverImageUrl} alt="封面" className="w-12 h-8 object-cover rounded border border-[#eacdd9]" />
                      ) : (
                        <div className="w-12 h-8 bg-[#f4e6ec] rounded border border-[#eacdd9] flex items-center justify-center text-[#a1456d]">
                          <ImagePlus size={14} />
                        </div>
                      )}
                      <label className="cursor-pointer p-1 text-[#a1456d] hover:text-[#ff80b7] transition-colors">
                        <Upload size={14} />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingCoverId === c.id}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadCoverForCourse(c.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </td>
                  <td className="py-3 text-[#1d0c13]">{c.name}</td>
                  <td className="py-3 text-[#1d0c13]">{c.instructor}</td>
                  <td className="py-3 text-[#1d0c13]">{c.category}</td>
                  <td className="py-3 text-[#a1456d]">{formatDate(c.startTime)}</td>
                  <td className="py-3">
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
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

export default AdminCourseManagement;
