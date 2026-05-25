'use client';

import './globals.css';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Search, LogOut } from 'lucide-react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const dieuHuong = useRouter();
  const [tongSoLuongTrongGio, setTongSoLuongTrongGio] = useState(0);
  const [thongTinUser, setThongTinUser] = useState<any>(null);

  const khoiTaoDuLieu = () => {
    if (typeof window !== 'undefined') {
      // Giỏ hàng
      const gioHang = JSON.parse(localStorage.getItem('gio_hang') || '[]');
      const tongSo = gioHang.reduce((tong: number, matHang: any) => tong + (matHang.SoLuongMua || 0), 0);
      setTongSoLuongTrongGio(tongSo);

      // Thông tin user
      const user = localStorage.getItem('user_info');
      if (user) {
        setThongTinUser(JSON.parse(user));
      } else {
        setThongTinUser(null);
      }
    }
  };

  useEffect(() => {
    khoiTaoDuLieu();
    window.addEventListener('storage', khoiTaoDuLieu);
    window.addEventListener('cap_nhat_gio_hang', khoiTaoDuLieu);
    window.addEventListener('cap_nhat_user', khoiTaoDuLieu);

    return () => {
      window.removeEventListener('storage', khoiTaoDuLieu);
      window.removeEventListener('cap_nhat_gio_hang', khoiTaoDuLieu);
      window.removeEventListener('cap_nhat_user', khoiTaoDuLieu);
    };
  }, []);

  return (
    <html lang="vi">
      <body className="antialiased bg-slate-50 text-slate-800">
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 z-40 transition-all">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            {/* Logo */}
            <div onClick={() => dieuHuong.push('/')} className="text-xl font-black text-blue-600 cursor-pointer flex items-center gap-1">
              Didong<span className="text-slate-900">QA</span>
            </div>

            {/* Thanh tìm kiếm */}
            <div className="flex-1 max-w-md relative hidden sm:block">
              <input type="text" placeholder="Tìm kiếm sản phẩm..." className="w-full bg-slate-100 p-2.5 rounded-full pl-9 text-xs" />
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>

            {/* Các icon bên phải */}
            <div className="flex items-center gap-4">
              <button onClick={() => dieuHuong.push('/khach-hang/gio-hang')} className="p-2 relative">
                <ShoppingCart size={20} />
                {tongSoLuongTrongGio > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {tongSoLuongTrongGio}
                  </span>
                )}
              </button>

              {/* Khu vực User - Đã update thiết kế */}
              {thongTinUser ? (
                <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-full py-1 pl-1 pr-3 transition-all cursor-pointer">
                  {/* Avatar + Dot Online */}
                  <div className="relative">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {thongTinUser?.TenDangNhap?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-slate-100 rounded-full"></div>
                  </div>

                  {/* Tên & Vai trò */}
                  <div className="hidden md:flex flex-col items-start mr-2">
                    <p className="text-[11px] font-bold text-slate-800 leading-tight">
                      {thongTinUser.TenDangNhap}
                    </p>
                    <p className="text-[9px] text-blue-600 font-semibold uppercase tracking-wider">
                      {thongTinUser.VaiTro}
                    </p>
                  </div>

                  {/* Nút Đăng xuất */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      localStorage.removeItem('user_info');
                      window.dispatchEvent(new Event('cap_nhat_user'));
                      dieuHuong.push('/dang-nhap');
                    }} 
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-white rounded-full transition-colors"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => dieuHuong.push('/dang-nhap')} 
                  className="text-xs font-bold text-slate-600 px-4 py-2 border border-slate-200 rounded-full hover:bg-slate-100 hover:border-blue-300 hover:text-blue-600 transition-all"
                >
                  Đăng nhập
                </button>
              )}
            </div>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}