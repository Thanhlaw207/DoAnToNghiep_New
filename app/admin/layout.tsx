'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, Package, Users, UserCircle, UserCog,
  Tags, UserPen, LogOut, ChevronRight, ChevronDown, BarChart3 
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const dieu_huong = useRouter();
  const duong_dan_hien_tai = usePathname();
  const [ten_admin, setTenAdmin] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [mo_tai_khoan, setMoTaiKhoan] = useState(false);

  useEffect(() => {
    // Thêm setTimeout để đảm bảo localStorage đã được load xong trước khi kiểm tra
    const timer = setTimeout(() => {
      try {
        // Lấy theo key 'user_info' (phải đồng nhất với trang Đăng nhập)
        const du_lieu = localStorage.getItem('user_info');
        
        if (!du_lieu) {
          dieu_huong.push('/dang-nhap');
          return;
        }

        const nguoi_dung = JSON.parse(du_lieu);
        // Kiểm tra cả 2 trường hợp viết hoa/thường của key vai trò
        const vai_tro = nguoi_dung.vai_tro || nguoi_dung.VaiTro;

        if (vai_tro !== 'Admin') {
          alert("Bạn không có quyền truy cập Admin!");
          dieu_huong.push('/'); 
          return;
        }

        setTenAdmin(nguoi_dung.ho_ten || nguoi_dung.HoTen || 'Admin');
        setIsAuthorized(true);
      } catch (error) {
        console.error("Lỗi xác thực:", error);
        dieu_huong.push('/dang-nhap');
      }
    }, 150); // Chờ 150ms để ổn định luồng

    return () => clearTimeout(timer);
  }, [dieu_huong]);

  if (!isAuthorized) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center font-bold text-indigo-400 animate-pulse">
      ĐANG XÁC THỰC QUYỀN TRUY CẬP...
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <aside className="w-72 bg-[#1e293b] fixed h-full z-20 flex flex-col p-6 shadow-2xl overflow-y-auto custom-scrollbar">
        <div className="mb-10 px-2">
          <h2 className="text-2xl font-black text-white italic tracking-tighter">
            Didong<span className="text-indigo-400">QA</span> 
            <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded ml-2 not-italic font-bold">Admin</span>
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
            Quản trị: <span className="text-indigo-300">{ten_admin}</span>
          </p>
        </div>

        <nav className="flex-1 space-y-2">
          <MenuLink item={{ ten: 'Tổng quan', path: '/admin/tong-quan', icon: <LayoutDashboard size={18} /> }} active={duong_dan_hien_tai === '/admin/tong-quan'} />

          <div className="space-y-1">
            <button 
              onClick={() => setMoTaiKhoan(!mo_tai_khoan)}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                duong_dan_hien_tai.includes('/admin/tai-khoan') ? 'text-white bg-white/5' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-4">
                <Users size={18} />
                <span className="uppercase tracking-wide">Tài khoản</span>
              </div>
              {mo_tai_khoan ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            
            {mo_tai_khoan && (
              <div className="ml-6 space-y-1 animate-in slide-in-from-top-2 duration-200">
                <MenuLink item={{ ten: 'Người dùng', path: '/admin/tai-khoan/nguoi-dung', icon: <UserCircle size={16} /> }} active={duong_dan_hien_tai === '/admin/tai-khoan/nguoi-dung'} isSub />
                <MenuLink item={{ ten: 'Nhân viên', path: '/admin/tai-khoan/nhan-vien', icon: <UserCog size={16} /> }} active={duong_dan_hien_tai === '/admin/tai-khoan/nhan-vien'} isSub />
              </div>
            )}
          </div>

          <MenuLink item={{ ten: 'Danh mục', path: '/admin/danh-muc', icon: <Tags size={18} /> }} active={duong_dan_hien_tai === '/admin/danh-muc'} />
          <MenuLink item={{ ten: 'Sản phẩm', path: '/admin/san-pham', icon: <Package size={18} /> }} active={duong_dan_hien_tai === '/admin/san-pham'} />
          <MenuLink item={{ ten: 'Doanh thu', path: '/admin/doanh-thu', icon: <BarChart3 size={18} /> }} active={duong_dan_hien_tai === '/admin/doanh-thu'} />
          
          <div className="pt-4 mt-4 border-t border-white/5">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] ml-4 mb-2">Cá nhân</p>
            <MenuLink item={{ ten: 'Hồ sơ của tôi', path: '/admin/ho-so', icon: <UserPen size={18} /> }} active={duong_dan_hien_tai === '/admin/ho-so'} />
          </div>
        </nav>

        <div className="pt-6 border-t border-white/5">
           <button onClick={() => { localStorage.removeItem('user_info'); window.location.href='/dang-nhap'; }}
             className="w-full flex items-center gap-3 px-4 py-4 bg-rose-500/10 text-rose-400 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all group">
             <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
             Đăng xuất hệ thống
           </button>
        </div>
      </aside>

      <main className="flex-1 ml-72 p-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[92vh]">
          {children}
        </div>
      </main>
    </div>
  );
}

function MenuLink({ item, active, isSub = false }: { item: any, active: boolean, isSub?: boolean }) {
  return (
    <Link href={item.path}
      className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
        active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/40' 
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
      } ${isSub ? 'py-2.5 text-xs' : ''}`}>
      <div className="flex items-center gap-4">
        {item.icon}
        <span className="uppercase tracking-wide">{item.ten}</span>
      </div>
      {active && !isSub && <ChevronRight size={16} />}
    </Link>
  );
}