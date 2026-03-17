'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function TrangDangNhap() {
  const [email, setEmail] = useState('');
  const [mat_khau, setMatKhau] = useState('');
  const [loading, setLoading] = useState(false);

  const xu_ly_dang_nhap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const phan_hoi = await fetch('/api/auth/dang-nhap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mat_khau }),
      });

      const du_lieu = await phan_hoi.json();

      if (phan_hoi.ok) {
        localStorage.clear();
        localStorage.setItem('user', JSON.stringify(du_lieu.user));
        const roleId = Number(du_lieu.user.id_vai_tro);

        if (roleId === 1) {
          window.location.href = '/admin'; 
        } else {
          window.location.href = '/';
        }
      } else {
        alert(du_lieu.error || 'Tài khoản hoặc mật khẩu không chính xác!');
      }
    } catch (error) {
      alert("Lỗi hệ thống!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#f0f9ff] p-4 font-sans">
      {/* Background Decor - Tạo hiệu ứng chiều sâu */}
      <div className="fixed top-[-10%] left-[-5%] w-72 h-72 bg-sky-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="fixed bottom-[-10%] right-[-5%] w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

      {/* Card Chính */}
      <div className="bg-white/80 backdrop-blur-xl p-10 md:p-12 rounded-[3rem] shadow-[0_20px_50px_rgba(186,230,253,0.4)] w-full max-w-[440px] border border-white relative z-10">
        
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-sky-500 italic tracking-tighter mb-1">DidongQA</h1>
          <p className="text-sky-300 text-[9px] font-black uppercase tracking-[0.4em]">Hệ thống quản lý thông minh</p>
        </div>
        
        <form onSubmit={xu_ly_dang_nhap} className="space-y-5">
          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-sky-400 ml-5 uppercase tracking-widest">Email đăng nhập</label>
            <input 
              type="email" 
              placeholder="admin@didongqa.vn" 
              className="w-full bg-white/50 border-2 border-sky-50 focus:border-sky-300 focus:bg-white p-4 pl-6 rounded-2xl outline-none transition-all duration-300 font-semibold text-slate-600 shadow-sm"
              onChange={(e) => setEmail(e.target.value)} 
              required
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-sky-400 ml-5 uppercase tracking-widest">Mật mã bảo mật</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="w-full bg-white/50 border-2 border-sky-50 focus:border-sky-300 focus:bg-white p-4 pl-6 rounded-2xl outline-none transition-all duration-300 font-semibold text-slate-600 shadow-sm"
              onChange={(e) => setMatKhau(e.target.value)} 
              required
            />
          </div>

          {/* Login Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-sky-500 text-white h-[58px] rounded-2xl font-black hover:bg-sky-600 shadow-lg shadow-sky-200 transition-all active:scale-[0.98] uppercase tracking-[0.15em] text-xs flex items-center justify-center mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : "Vào hệ thống"}
          </button>
        </form>

        {/* Chuyển sang Đăng ký */}
        <div className="mt-10 pt-6 border-t border-sky-50 text-center">
          <p className="text-slate-400 text-xs font-medium mb-3 text-italic">Bạn là thành viên mới?</p>
          <Link href="/dang-ky">
            <span className="inline-block px-10 py-3 rounded-xl bg-sky-50 text-sky-600 font-black text-[10px] uppercase tracking-widest hover:bg-sky-100 transition-all cursor-pointer shadow-sm border border-sky-100/50">
              Đăng ký tài khoản
            </span>
          </Link>
        </div>
      </div>

      <p className="mt-8 text-sky-200 text-[9px] font-bold uppercase tracking-[0.5em]">Simple • Elegant • Secure</p>
    </div>
  );
}