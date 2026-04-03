
import React, { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Music, TrendingUp, Users } from 'lucide-react';
import { API_BASE } from '../lib/api';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type Summary = {
  memberCount: number;
  videoCount: number;
  todayClassCount: number;
  todayBookings: number;
  todayGrossRevenue: number;
  todayInstructorPayout: number;
  todayNetRevenue: number;
};

type TodayClassItem = {
  classId: number;
  name: string;
  instructor: string;
  category: string;
  startTime: string;
  durationMinutes: number;
  unitPrice: number;
  bookingCount: number;
  grossRevenue: number;
};

type InstructorRevenueItem = {
  instructor: string;
  bookingCount: number;
  grossRevenue: number;
  instructorPayout: number;
};

type CategoryPopularityItem = {
  category: string;
  bookingCount: number;
};

type DailyRevenueItem = {
  date: string;
  bookingCount: number;
  grossRevenue: number;
};

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [todayClasses, setTodayClasses] = useState<TodayClassItem[]>([]);
  const [revenueByInstructor, setRevenueByInstructor] = useState<InstructorRevenueItem[]>([]);
  const [popularityByCategory, setPopularityByCategory] = useState<CategoryPopularityItem[]>([]);
  const [dailyRevenue, setDailyRevenue] = useState<DailyRevenueItem[]>([]);
  const [loading, setLoading] = useState(false);

  const currentMonth = useMemo(() => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return ym;
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [s, tc, ri, pc, dr] = await Promise.all([
          fetch(`${API_BASE}/api/dashboard/summary`).then((r) => (r.ok ? r.json() : Promise.reject())),
          fetch(`${API_BASE}/api/dashboard/today-classes`).then((r) => (r.ok ? r.json() : Promise.reject())),
          fetch(`${API_BASE}/api/dashboard/revenue-by-instructor`).then((r) => (r.ok ? r.json() : Promise.reject())),
          fetch(`${API_BASE}/api/dashboard/popularity-by-category`).then((r) => (r.ok ? r.json() : Promise.reject())),
          fetch(`${API_BASE}/api/dashboard/daily-revenue?month=${encodeURIComponent(currentMonth)}`).then((r) =>
            r.ok ? r.json() : Promise.reject(),
          ),
        ]);

        setSummary({
          memberCount: s.memberCount ?? 0,
          videoCount: s.videoCount ?? 0,
          todayClassCount: s.todayClassCount ?? 0,
          todayBookings: s.todayBookings ?? 0,
          todayGrossRevenue: s.todayGrossRevenue ?? 0,
          todayInstructorPayout: s.todayInstructorPayout ?? 0,
          todayNetRevenue: s.todayNetRevenue ?? 0,
        });
        setTodayClasses(Array.isArray(tc) ? tc : []);
        setRevenueByInstructor(Array.isArray(ri) ? ri : []);
        setPopularityByCategory(Array.isArray(pc) ? pc : []);
        setDailyRevenue(Array.isArray(dr) ? dr : []);
      } catch {
        setSummary(null);
        setTodayClasses([]);
        setRevenueByInstructor([]);
        setPopularityByCategory([]);
        setDailyRevenue([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [currentMonth]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const fmtMoney = (n: number) => {
    const v = Number.isFinite(n) ? n : 0;
    return v.toFixed(2);
  };

  const maxInstructorBookings = useMemo(
    () => Math.max(5, ...revenueByInstructor.map((i) => i.bookingCount || 0)),
    [revenueByInstructor],
  );

  const maxCategoryBookings = useMemo(
    () => Math.max(5, ...popularityByCategory.map((c) => c.bookingCount || 0)),
    [popularityByCategory],
  );

  return (
    <div className="flex flex-col lg:flex-row gap-8 px-10 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Sidebar - Today's Schedule */}
      <aside className="w-full lg:w-80 flex flex-col">
        <h2 className="text-[#1d0c13] text-[22px] font-bold leading-tight tracking-[-0.015em] mb-4">今日课程</h2>
        <div className="flex flex-col gap-2">
          {todayClasses.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm px-4 py-4 border border-[#f4e6ec] text-sm text-[#a1456d]">
              {loading ? '加载中...' : '今天暂无课程'}
            </div>
          ) : (
            todayClasses.map((c) => (
              <div
                key={c.classId}
                className="flex items-center gap-4 bg-white rounded-xl shadow-sm px-4 min-h-[72px] py-2 border border-[#f4e6ec] transition-all hover:shadow-md"
              >
                <div className="text-[#1d0c13] flex items-center justify-center rounded-lg bg-[#f4e6ec] shrink-0 size-12">
                  <Music size={24} />
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <p className="text-[#1d0c13] text-base font-bold leading-normal truncate">
                    {c.category} · {c.instructor}
                  </p>
                  <p className="text-[#a1456d] text-sm font-normal leading-normal">
                    {formatTime(c.startTime)} · {c.bookingCount}人 · ¥{fmtMoney(c.grossRevenue)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Content - Dashboard */}
      <div className="flex-1 flex flex-col">
        <h1 className="text-[#1d0c13] text-[32px] font-bold leading-tight mb-6">管理员仪表盘</h1>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
            <p className="text-[#1d0c13] text-base font-medium mb-1 flex items-center gap-2">
              <Users size={18} className="text-[#a1456d]" /> 成员总数
            </p>
            <p className="text-[#1d0c13] text-3xl font-bold">
              {summary ? summary.memberCount : '--'}
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
            <p className="text-[#1d0c13] text-base font-medium mb-1 flex items-center gap-2">
              <Music size={18} className="text-[#a1456d]" /> 今日课程数
            </p>
            <p className="text-[#1d0c13] text-3xl font-bold">
              {summary ? summary.todayClassCount : '--'}
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
            <p className="text-[#1d0c13] text-base font-medium mb-1 flex items-center gap-2">
              <TrendingUp size={18} className="text-[#a1456d]" /> 今日预约 / 净收入 (¥)
            </p>
            <p className="text-[#1d0c13] text-3xl font-bold">
              {summary ? `${summary.todayBookings} / ${fmtMoney(summary.todayNetRevenue)}` : '--'}
            </p>
            {summary && (
              <p className="text-xs text-[#a1456d] mt-2">
                毛收入 ¥{fmtMoney(summary.todayGrossRevenue)} · 导师分成 ¥{fmtMoney(summary.todayInstructorPayout)}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
          {/* Instructor revenue */}
          <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="text-[#a1456d]" size={20} />
              <h2 className="text-[#1d0c13] text-xl font-bold">
                导师营收排行 {loading && <span className="text-sm text-[#a1456d] ml-2">加载中...</span>}
              </h2>
            </div>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={revenueByInstructor}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4e6ec" />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#a1456d', fontSize: 12 }}
                    tickFormatter={(v) => `¥${fmtMoney(Number(v))}`}
                  />
                  <YAxis
                    dataKey="instructor"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={80}
                    tick={{ fill: '#a1456d', fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #eacdd9', backgroundColor: '#fff' }}
                    formatter={(value: any, name) => {
                      if (name === 'grossRevenue') return [`¥${fmtMoney(Number(value))}`, '毛收入'];
                      if (name === 'instructorPayout') return [`¥${fmtMoney(Number(value))}`, '导师分成'];
                      if (name === 'bookingCount') return [String(value), '人数'];
                      return [String(value), name];
                    }}
                  />
                  <Bar
                    dataKey="grossRevenue"
                    name="grossRevenue"
                    fill="#ff80b7"
                    radius={[0, 10, 10, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category popularity */}
          <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="text-[#a1456d]" size={20} />
              <h2 className="text-[#1d0c13] text-xl font-bold">舞种受欢迎程度（人数）</h2>
            </div>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularityByCategory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4e6ec" />
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#a1456d', fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#a1456d', fontSize: 12 }}
                    allowDecimals={false}
                    domain={[0, maxCategoryBookings]}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #eacdd9', backgroundColor: '#fff' }}
                    formatter={(value: any) => [String(value), '人数']}
                  />
                  <Bar dataKey="bookingCount" fill="#a1456d" radius={[10, 10, 0, 0]} barSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Calendar revenue list */}
        <div className="bg-white p-6 rounded-2xl border border-[#eacdd9] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays className="text-[#a1456d]" size={20} />
            <h2 className="text-[#1d0c13] text-xl font-bold">本月课程总收入（日历）</h2>
            <span className="text-sm text-[#a1456d] font-bold ml-auto">{currentMonth}</span>
          </div>

          {dailyRevenue.length === 0 ? (
            <div className="text-sm text-[#a1456d]">{loading ? '加载中...' : '本月暂无数据'}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#eacdd9]">
                    <th className="text-left py-3 text-[#1d0c13] font-bold">日期</th>
                    <th className="text-left py-3 text-[#1d0c13] font-bold">人数</th>
                    <th className="text-left py-3 text-[#1d0c13] font-bold">毛收入(¥)</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyRevenue.map((row) => (
                    <tr key={row.date} className="border-b border-[#f4e6ec]">
                      <td className="py-3 text-[#1d0c13]">{row.date}</td>
                      <td className="py-3 text-[#a1456d]">{row.bookingCount}</td>
                      <td className="py-3 text-[#1d0c13] font-bold">¥{fmtMoney(row.grossRevenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
