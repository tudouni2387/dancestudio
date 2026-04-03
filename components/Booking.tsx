
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { API_BASE } from '../lib/api';

interface BackendClass {
  id: number;
  name: string;
  instructor: string;
  category: string;
  startTime: string;
  durationMinutes: number;
  room?: string;
  capacity?: number;
  coverImageUrl?: string;
}

const Booking: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [viewDate, setViewDate] = useState(new Date());
  const [classes, setClasses] = useState<BackendClass[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingClassId, setBookingClassId] = useState<number | null>(null);
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);
  const categories = ['ALL', 'AFRO', 'HIPHOP', 'BREAKING', 'JAZZ', 'KPOP'];

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/api/classes`);
        if (!res.ok) {
          throw new Error(`加载课程失败：${res.status}`);
        }
        const data: BackendClass[] = await res.json();
        setClasses(data);
      } catch (e: any) {
        setError(e.message || '加载课程失败');
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, []);

  const handleQuickBooking = async (danceClass: BackendClass) => {
    if (bookingClassId) return;
    try {
      setBookingClassId(danceClass.id);
      setBookingMessage(null);
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          danceClassId: danceClass.id,
          studentName: '测试学员',
          studentPhone: '13800000000',
        }),
      });
      if (!res.ok) {
        throw new Error('预约失败，请稍后重试');
      }
      const booking = await res.json();
      const bookingId = booking?.id;
      if (bookingId) {
        setBookingMessage(`预约成功！你的预约编号为：${bookingId}。请截图或记下该编号，届时凭此编号进行签到。`);
      } else {
        setBookingMessage('预约成功！我们已为你保留名额～');
      }
    } catch (e: any) {
      setBookingMessage(e.message || '预约失败，请稍后重试');
    } finally {
      setTimeout(() => setBookingClassId(null), 800);
    }
  };

  const filteredClasses = selectedCategory === 'ALL'
    ? classes
    : classes.filter(c => c.category.toUpperCase() === selectedCategory);

  // Calendar logic
  const currentMonth = viewDate.getMonth();
  const currentYear = viewDate.getFullYear();
  const today = new Date();
  
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthName = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonth = () => setViewDate(new Date(currentYear, currentMonth - 1, 1));
  const nextMonth = () => setViewDate(new Date(currentYear, currentMonth + 1, 1));

  const calendarDays = [];
  // Fill empty spaces for the first week
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  // Fill actual days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8 animate-in fade-in zoom-in-95 duration-500">
      <h1 className="text-[#1d0c13] text-[32px] font-bold mb-6 px-4">课程预订</h1>
      
      {/* Category Tabs */}
      <div className="flex gap-3 px-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`flex h-10 shrink-0 items-center justify-center rounded-xl px-6 transition-all ${
              selectedCategory === cat 
                ? 'bg-[#ff80b7] text-white shadow-lg' 
                : 'bg-[#f4e6ec] text-[#1d0c13] hover:bg-[#ff80b7]/20'
            }`}
          >
            <span className="text-sm font-bold">{cat}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
        {/* Real-time Calendar Card */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm h-fit">
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="p-2 hover:bg-[#f4e6ec] rounded-full transition-colors"><ChevronLeft size={20} /></button>
            <p className="text-[#1d0c13] text-lg font-bold">{monthName}</p>
            <button onClick={nextMonth} className="p-2 hover:bg-[#f4e6ec] rounded-full transition-colors"><ChevronRight size={20} /></button>
          </div>
          <div className="grid grid-cols-7 text-center gap-y-1">
            {['日', '一', '二', '三', '四', '五', '六'].map(d => (
              <div key={d} className="text-[#a1456d] text-xs font-bold py-2">{d}</div>
            ))}
            {calendarDays.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} className="h-10 w-10"></div>;
              
              const isToday = 
                day === today.getDate() && 
                currentMonth === today.getMonth() && 
                currentYear === today.getFullYear();

              return (
                <button
                  key={day}
                  className={`h-10 w-10 mx-auto flex items-center justify-center rounded-full text-sm font-medium transition-all ${
                    isToday ? 'bg-[#ff80b7] text-white ring-4 ring-[#ff80b7]/20 shadow-md scale-110' : 'text-[#1d0c13] hover:bg-[#f4e6ec]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Classes List */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <h2 className="text-[#1d0c13] text-2xl font-bold mb-2">本月热门课程</h2>
          {error && (
            <p className="text-sm text-red-500 mb-2">后端加载失败：{error}</p>
          )}
          {loading && (
            <p className="text-sm text-[#a1456d] mb-2">正在加载课程...</p>
          )}
          {bookingMessage && (
            <p className="text-sm text-emerald-600 mb-2">{bookingMessage}</p>
          )}
          {filteredClasses.length > 0 ? (
            filteredClasses.map(danceClass => {
              const start = new Date(danceClass.startTime);
              const dateLabel = `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日`;
              const timeLabel = `${start.getHours().toString().padStart(2, '0')}:${start.getMinutes()
                .toString()
                .padStart(2, '0')} 开始`;

              const image = danceClass.coverImageUrl || '';

              return (
              <div key={danceClass.id} className="bg-white rounded-2xl overflow-hidden border border-[#eacdd9] shadow-sm flex flex-col md:flex-row transition-transform hover:scale-[1.01]">
                <div 
                  className={`w-full md:w-64 aspect-video md:aspect-square ${image ? 'bg-cover bg-center' : 'bg-[#f4e6ec]'}`}
                  style={image ? { backgroundImage: `url("${image}")` } : undefined}
                ></div>
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#1d0c13] mb-2">{danceClass.name}</h3>
                    <p className="text-[#a1456d] font-medium">导师：{danceClass.instructor}</p>
                    <p className="text-[#a1456d] opacity-80">
                      {dateLabel} {timeLabel}
                    </p>
                  </div>
                  <button
                    onClick={() => handleQuickBooking(danceClass)}
                    disabled={bookingClassId === danceClass.id}
                    className="mt-4 w-full md:w-fit px-8 py-3 bg-[#ff80b7] text-white rounded-xl font-bold transition-all hover:bg-[#ff80b7]/90 active:scale-95 shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {bookingClassId === danceClass.id ? '预约中...' : '快速预订'}
                  </button>
                </div>
              </div>
              );
            })
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-[#eacdd9]">
              <p className="text-[#a1456d]">该分类下暂无课程</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;
