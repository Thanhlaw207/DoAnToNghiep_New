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

      if (phan_hoi.ok && du_lieu.success) {
        localStorage.clear();

        // SỬA Ở ĐÂY: Đồng bộ tên key là 'user_info'
        const userToSave = {
          ...du_lieu.user,
          TenDangNhap: du_lieu.user.TenDangNhap || du_lieu.user.ten_dang_nhap || 'Thành viên',
          VaiTro: du_lieu.user.VaiTro || du_lieu.user.vai_tro || 'KhachHang'
        };

        // Đổi thành 'user_info' để khớp với RootLayout
        localStorage.setItem('user_info', JSON.stringify(userToSave));

        // Thêm dòng này để RootLayout cập nhật ngay lập tức nếu cần
        window.dispatchEvent(new Event('cap_nhat_user'));

        if (userToSave.VaiTro === 'Admin' || userToSave.VaiTro === 'NhanVien') {
          window.location.href = '/admin/tong-quan'; 
        } else {
          window.location.href = '/'; 
        }
      } else {
        alert(du_lieu.error || 'Email hoặc mật khẩu không đúng!');
      }
    } catch (error) {
      console.error("Lỗi kết nối API:", error);
      alert("Không thể kết nối đến máy chủ hệ thống!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#f0f9ff] p-4 font-sans relative overflow-hidden">
      {/* Background Decor */}
      <div className="fixed top-[-10%] left-[-5%] w-72 h-72 bg-sky-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
      <div className="fixed bottom-[-10%] right-[-5%] w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>

      <div className="bg-white/80 backdrop-blur-xl p-10 md:p-12 rounded-[3rem] shadow-[0_20px_50px_rgba(186,230,253,0.4)] w-full max-w-[440px] border border-white relative z-10">
        
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-sky-500 italic tracking-tighter mb-1 uppercase">DidongQA</h1>
          <p className="text-sky-300 text-[9px] font-black uppercase tracking-[0.4em]">Hệ thống quản lý đồ án</p>
        </div>
        
        <form onSubmit={xu_ly_dang_nhap} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-sky-400 ml-5 uppercase tracking-widest">Email đăng nhập</label>
            <input 
              type="email" 
              placeholder="Nhập email của bạn" 
              className="w-full bg-white/50 border-2 border-sky-50 focus:border-sky-300 focus:bg-white p-4 pl-6 rounded-2xl outline-none transition-all duration-300 font-semibold text-slate-600 shadow-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)} 
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-sky-400 ml-5 uppercase tracking-widest">Mật mã bảo mật</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="w-full bg-white/50 border-2 border-sky-50 focus:border-sky-300 focus:bg-white p-4 pl-6 rounded-2xl outline-none transition-all duration-300 font-semibold text-slate-600 shadow-sm"
              value={mat_khau}
              onChange={(e) => setMatKhau(e.target.value)} 
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-sky-500 text-white h-[58px] rounded-2xl font-black hover:bg-sky-600 shadow-lg shadow-sky-200 transition-all active:scale-[0.98] uppercase tracking-[0.15em] text-xs flex items-center justify-center mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : "ĐĂNG NHẬP HỆ THỐNG"}
          </button>
        </form>

        <div className="mt-10 pt-6 border-t border-sky-50 text-center">
          <p className="text-slate-400 text-xs font-medium mb-3">Chưa có tài khoản?</p>
          <Link href="/dang-ky">
            <span className="inline-block px-10 py-3 rounded-xl bg-sky-50 text-sky-600 font-black text-[10px] uppercase tracking-widest hover:bg-sky-100 transition-all cursor-pointer border border-sky-100/50">
              Tạo tài khoản mới
            </span>
          </Link>
        </div>
      </div>
      
      <p className="mt-8 text-sky-200 text-[9px] font-bold uppercase tracking-[0.5em]">Simple • Elegant • Secure</p>
    </div>
  );
}