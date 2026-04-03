import React, { useEffect, useMemo, useState } from 'react';

import { API_BASE } from '../lib/api';

interface RoomPositionSelectionProps {
  bookingId: number | null;
  onBack: () => void;
}

interface BookingDetail {
  id: number;
  danceClassId: number;
  studentName: string;
}

interface DanceClassDetail {
  id: number;
  name: string;
  instructor: string;
  room?: string;
  capacity?: number;
  startTime: string;
}

const RoomPositionSelection: React.FC<RoomPositionSelectionProps> = ({ bookingId, onBack }) => {
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [danceClass, setDanceClass] = useState<DanceClassDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<number | null>(null);

  useEffect(() => {
    if (!bookingId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const bookingRes = await fetch(`${API_BASE}/api/bookings/${bookingId}`);
        if (!bookingRes.ok) {
          throw new Error('获取预约信息失败，请返回重试');
        }
        const bookingData: BookingDetail = await bookingRes.json();
        setBooking(bookingData);

        const classRes = await fetch(`${API_BASE}/api/classes/${bookingData.danceClassId}`);
        if (!classRes.ok) {
          throw new Error('获取课程信息失败，请返回重试');
        }
        const classData: DanceClassDetail = await classRes.json();
        setDanceClass(classData);
      } catch (e: any) {
        setError(e.message || '加载舞室座位信息失败');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [bookingId]);

  const capacity = danceClass?.capacity && danceClass.capacity > 0 ? danceClass.capacity : 24;

  const positions = useMemo(() => {
    return Array.from({ length: capacity }, (_, i) => i + 1);
  }, [capacity]);

  const formattedTime = useMemo(() => {
    if (!danceClass) return '';
    const start = new Date(danceClass.startTime);
    return `${start.getMonth() + 1}月${start.getDate()}日 ${start
      .getHours()
      .toString()
      .padStart(2, '0')}:${start.getMinutes().toString().padStart(2, '0')}`;
  }, [danceClass]);

  return (
    <div className="max-w-[900px] mx-auto px-4 py-10 animate-in fade-in zoom-in-95 duration-500">
      <button
        onClick={onBack}
        className="mb-4 text-sm text-[#a1456d] hover:text-[#ff80b7] underline-offset-4 hover:underline"
      >
        ← 返回签到
      </button>

      <div className="bg-white rounded-[32px] border border-[#eacdd9] shadow-xl p-8">
        <h1 className="text-[#1d0c13] text-2xl font-bold mb-4">选择舞池位置</h1>
        {danceClass && (
          <p className="text-sm text-[#a1456d] mb-6">
            课程：{danceClass.name} · 导师：{danceClass.instructor} ·{' '}
            {danceClass.room ? `舞室：${danceClass.room}` : '舞室：未设置'} · {formattedTime}
          </p>
        )}

        {loading && <p className="text-sm text-[#a1456d] mb-4">正在加载座位信息...</p>}
        {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

        {/* 舞室布局示意 */}
        <div className="bg-[#fcf8fa] rounded-3xl border border-[#f4e6ec] p-6 mb-6">
          {/* 镜子在上方 */}
          <div className="mb-4 flex items-center justify-center">
            <div className="w-full max-w-md h-8 rounded-2xl bg-gradient-to-r from-[#ffe4f1] via-white to-[#ffe4f1] border border-[#ffb3d3] flex items-center justify-center shadow-sm">
              <span className="text-xs font-bold text-[#a1456d] tracking-[0.2em]">镜 子 墙</span>
            </div>
          </div>

          {/* 舞池位置网格 */}
          <div className="relative flex gap-4">
            {/* 前门 / 后门标识 */}
            <div className="flex flex-col justify-between text-xs text-[#a1456d] w-16">
              <div className="flex flex-col items-start gap-1">
                <span className="font-bold">前门</span>
                <div className="w-10 h-8 rounded-xl border border-[#ffb3d3] bg-white shadow-sm flex items-center justify-center text-[10px]">
                  入场
                </div>
              </div>
              <div className="flex flex-col items-start gap-1">
                <span className="font-bold">后门</span>
                <div className="w-10 h-8 rounded-xl border border-[#eacdd9] bg-[#f4e6ec] shadow-sm flex items-center justify-center text-[10px]">
                  离场
                </div>
              </div>
            </div>

            <div className="flex-1">
              <div className="grid grid-cols-6 gap-3 justify-items-center">
                {positions.map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setSelectedPosition(pos)}
                    className={`w-10 h-10 rounded-full text-xs font-bold flex items-center justify-center transition-all shadow-sm ${
                      selectedPosition === pos
                        ? 'bg-[#ff80b7] text-white ring-2 ring-[#ff80b7]/40 scale-110'
                        : 'bg-white text-[#1d0c13] border border-[#eacdd9] hover:bg-[#ff80b7]/10'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {selectedPosition && (
          <p className="text-sm text-emerald-600 font-medium mb-4">
            已选择位置号：{selectedPosition}。请记住自己的位置号，进入舞池后按此站位。
          </p>
        )}
        {!selectedPosition && (
          <p className="text-sm text-[#a1456d] mb-4">点击数字按钮选择你在舞池中的站位。</p>
        )}

        <div className="flex justify-end">
          <button
            onClick={onBack}
            className="px-6 py-2 rounded-xl bg-[#ff80b7] text-white text-sm font-bold hover:bg-[#ff80b7]/90 transition-all shadow-md active:scale-95"
          >
            选好了，返回
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomPositionSelection;

