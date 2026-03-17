'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // Thêm Link để chuyển trang không bị load lại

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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-[440px]">
        {/* Card chính - Tăng bo góc và đổ bóng nhẹ */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-10">
          
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-2xl font-bold text-slate-900">Tạo tài khoản</h1>
            <p className="text-slate-500 mt-2 text-sm">Chào mừng bạn đến với hệ thống DidongQA</p>
          </div>

          {!dangXacThuc ? (
            <form onSubmit={handleNhanDangKy} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Họ và tên</label>
                <input 
                  type="text" required
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all placeholder:text-slate-400 text-sm"
                  placeholder="Nhập họ tên của bạn"
                  onChange={(e) => setForm({...form, ho_ten: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                <input 
                  type="email" required
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all placeholder:text-slate-400 text-sm"
                  placeholder="Nhập email của bạn"
                  onChange={(e) => setForm({...form, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Mật khẩu</label>
                <input 
                  type="password" required
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all placeholder:text-slate-400 text-sm"
                  placeholder="Tối thiểu 6 ký tự"
                  onChange={(e) => setForm({...form, mat_khau: e.target.value})}
                />
              </div>

              <div className="pt-2">
                <button 
                  type="submit" disabled={loading}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
                >
                  {loading ? 'Đang xử lý...' : 'Đăng ký'}
                </button>
              </div>

              {/* Dòng đăng nhập nhỏ nhỏ nè sếp */}
              <p className="text-center text-sm text-slate-500">
                Bạn đã có tài khoản?{' '}
                <Link href="/dang-nhap" className="text-blue-600 font-bold hover:underline underline-offset-4">
                  Đăng nhập ngay
                </Link>
              </p>
            </form>
          ) : (
            <div className="space-y-8 text-center animate-in fade-in duration-300">
              <div>
                <p className="text-slate-600 text-sm">Mã xác thực đã được gửi về</p>
                <p className="font-bold text-slate-900 text-lg mt-1">{form.email}</p>
              </div>

              <input 
                type="text" maxLength={6}
                className="w-full px-4 py-5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-center text-4xl font-bold tracking-[0.3em] focus:border-blue-500 focus:bg-white outline-none transition-all text-blue-600"
                placeholder="000000"
                onChange={(e) => setOtpNhapVao(e.target.value)}
              />

              <div className="space-y-4">
                <button 
                  onClick={handleXacNhanOTP} disabled={loading}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all"
                >
                  Xác thực ngay
                </button>
                <button 
                  onClick={() => setDangXacThuc(false)}
                  className="text-sm text-slate-500 font-medium hover:text-blue-600 transition-colors"
                >
                  Quay lại sửa thông tin
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer ngoài card */}
        <p className="text-center text-slate-400 text-[11px] mt-10 uppercase tracking-widest font-semibold">
          © 2024 DidongQA - Administration System
        </p>
      </div>
    </div>
  );
}