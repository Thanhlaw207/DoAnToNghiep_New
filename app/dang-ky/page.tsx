'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TrangDangKy() {
  const [form, setForm] = useState({ ho_ten: '', email: '', mat_khau: '' });
  const [otpVuaGui, setOtpVuaGui] = useState(''); 
  const [otpNhapVao, setOtpNhapVao] = useState('');
  const [dangXacThuc, setDangXacThuc] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleNhanDangKy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/gui-ma', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpVuaGui(data.otp);
        setDangXacThuc(true);
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert("Lỗi kết nối!");
    } finally {
      setLoading(false);
    }
  };

  const handleXacNhanOTP = async () => {
    if (otpNhapVao !== otpVuaGui) return alert("Mã OTP không đúng!");
    setLoading(true);
    const res = await fetch('/api/auth/dang-ky', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      router.push('/dang-nhap');
    } else {
      const data = await res.json();
      alert(data.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#eef6ff] flex items-center justify-center p-6">
      <div className="w-full max-w-[500px] bg-white rounded-[40px] shadow-sm p-12">
        
        {/* Logo & Header giống ảnh mẫu */}
        <div className="text-center mb-8">
          <h1 className="text-[#00a6f3] text-4xl font-black italic tracking-tight mb-1">
            DidongQA
          </h1>
          <p className="text-[#00a6f3] text-[10px] font-bold tracking-[0.2em] uppercase">
            Hệ thống quản lý thông minh
          </p>
        </div>

        {!dangXacThuc ? (
          <form onSubmit={handleNhanDangKy} className="space-y-5">
            <div>
              <label className="block text-[11px] font-black text-[#00a6f3] mb-2 uppercase tracking-wider">Họ và tên</label>
              <input 
                type="text" required
                className="w-full px-5 py-4 bg-[#eef6ff] border-none rounded-2xl focus:ring-2 focus:ring-[#00a6f3] outline-none transition-all placeholder:text-slate-400 text-sm font-medium shadow-inner"
                placeholder="Nhập họ tên của bạn"
                onChange={(e) => setForm({...form, ho_ten: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-[#00a6f3] mb-2 uppercase tracking-wider">Email đăng ký</label>
              <input 
                type="email" required
                className="w-full px-5 py-4 bg-[#eef6ff] border-none rounded-2xl focus:ring-2 focus:ring-[#00a6f3] outline-none transition-all placeholder:text-slate-400 text-sm font-medium shadow-inner"
                placeholder="admin@gmail.com"
                onChange={(e) => setForm({...form, email: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-[#00a6f3] mb-2 uppercase tracking-wider">Mật khẩu bảo mật</label>
              <input 
                type="password" required
                className="w-full px-5 py-4 bg-[#eef6ff] border-none rounded-2xl focus:ring-2 focus:ring-[#00a6f3] outline-none transition-all placeholder:text-slate-400 text-sm font-medium shadow-inner"
                placeholder="••••••"
                onChange={(e) => setForm({...form, mat_khau: e.target.value})}
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit" disabled={loading}
                className="w-full bg-[#00a6f3] text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-[#0095db] transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
              >
                {loading ? 'Đang xử lý...' : 'Tạo tài khoản'}
              </button>
            </div>

            <div className="text-center pt-4">
              <p className="text-slate-400 text-[11px] font-bold mb-3">Bạn là thành viên cũ?</p>
              <Link href="/dang-nhap" 
                className="inline-block px-8 py-3 bg-[#eef6ff] text-[#00a6f3] rounded-xl text-[11px] font-black uppercase tracking-wider hover:bg-[#e2efff] transition-colors"
              >
                Đăng nhập ngay
              </Link>
            </div>
          </form>
        ) : (
          <div className="space-y-8 text-center animate-in fade-in duration-300">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Mã xác thực gửi tới</p>
              <p className="font-black text-[#00a6f3] text-lg mt-1">{form.email}</p>
            </div>

            <input 
              type="text" maxLength={6}
              className="w-full px-4 py-5 bg-[#eef6ff] border-none rounded-3xl text-center text-4xl font-black tracking-[0.3em] focus:ring-2 focus:ring-[#00a6f3] outline-none transition-all text-[#00a6f3] shadow-inner"
              placeholder="000000"
              onChange={(e) => setOtpNhapVao(e.target.value)}
            />

            <div className="space-y-4">
              <button 
                onClick={handleXacNhanOTP} disabled={loading}
                className="w-full bg-[#00a6f3] text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-[#0095db] shadow-lg shadow-blue-100 transition-all"
              >
                Xác thực ngay
              </button>
              <button 
                onClick={() => setDangXacThuc(false)}
                className="text-[11px] text-slate-400 font-black uppercase tracking-widest hover:text-[#00a6f3] transition-colors"
              >
                Quay lại sửa thông tin
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-center gap-4 mt-12 opacity-40">
           <span className="text-[9px] font-bold text-[#00a6f3] tracking-[0.3em] uppercase">Simple • Elegant • Secure</span>
        </div>
      </div>
    </div>
  );
}