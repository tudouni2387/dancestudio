
import React, { useState } from 'react';

import { API_BASE } from '../lib/api';

interface CheckInProps {
  onCheckInSuccess?: (bookingId: number) => void;
}

const CheckIn: React.FC<CheckInProps> = ({ onCheckInSuccess }) => {
  const [checkedIn, setCheckedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string>('');

  const handleCheckIn = async () => {
    if (!bookingId) {
      setMessage('请先输入预约编号（bookingId）');
      return;
    }
    try {
      setLoading(true);
      setMessage(null);
      const res = await fetch(`${API_BASE}/api/checkins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: Number(bookingId) }),
      });
      if (!res.ok) {
        throw new Error('签到失败，请检查预约编号');
      }
      setCheckedIn(true);
      if (onCheckInSuccess) {
        onCheckInSuccess(Number(bookingId));
      }
      setMessage('签到成功！欢迎进入舞池～');
    } catch (e: any) {
      setMessage(e.message || '签到失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[512px] mx-auto px-4 py-12 animate-in slide-in-from-bottom-8 duration-700">
      <div className="bg-white rounded-[32px] border border-[#eacdd9] shadow-xl p-8 flex flex-col items-center">
        <h1 className="text-[#1d0c13] text-3xl font-bold mb-10 w-full text-left">入场签到</h1>

        <p className="text-[#1d0c13] text-base font-medium mb-4">输入预约编号完成签到</p>
        <input
          value={bookingId}
          onChange={e => setBookingId(e.target.value)}
          placeholder="预约编号（bookingId）"
          className="w-full max-w-[240px] h-11 px-3 mb-4 rounded-xl border border-[#eacdd9] focus:outline-none focus:ring-2 focus:ring-[#ff80b7] text-sm"
        />
        {message && (
          <p className="text-sm mb-4 text-[#a1456d]">{message}</p>
        )}

        <button 
          onClick={handleCheckIn}
          disabled={checkedIn || loading}
          className={`w-full max-w-[200px] h-14 rounded-2xl font-bold text-lg transition-all shadow-lg active:scale-95 ${
            checkedIn 
              ? 'bg-[#f4e6ec] text-[#a1456d] cursor-default' 
              : 'bg-[#ff80b7] text-white hover:bg-[#ff80b7]/90'
          }`}
        >
          {checkedIn ? '已确认' : loading ? '签到中...' : '确认'}
        </button>
      </div>
    </div>
  );
};

export default CheckIn;
