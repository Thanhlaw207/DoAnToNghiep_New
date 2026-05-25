'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Boxes,
  TicketPercent,
  MessageSquare,
  BarChart3,
  UserPen,
  LogOut,
  ChevronRight,
} from 'lucide-react';

export default function NhanVienLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [tenHienThi, setTenHienThi] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const data = localStorage.getItem('user');
        
        // 1. Nếu không có dữ liệu -> Bắt đăng nhập
        if (!data) {
          router.replace('/dang-nhap');
          return;
        }

        const user = JSON.parse(data);
        const role = user.VaiTro || user.vai_tro;

        // 2. PHÂN QUYỀN TOÀN DIỆN: Cho phép cả Nhân viên và Admin vào
        // Chấp nhận mọi biến thể chữ (có dấu/không dấu) để tránh lỗi Database
        const coQuyenTruyCap = 
          role === 'Nhân viên' || 
          role === 'NhanVien' || 
          role === 'Admin';

        if (!coQuyenTruyCap) {
          console.error("Truy cập bị từ chối. Quyền:", role);
          router.replace('/'); // Khách hàng bình thường thì văng ra trang chủ
          return;
        }

        // 3. Hiển thị tên (Nếu là Admin thì chú thích thêm để dễ phân biệt)
        const name = user.HoTen || user.ho_ten || 'Thành viên';
        setTenHienThi(role === 'Admin' ? `${name} (Sếp)` : name);
        
        setIsAuthorized(true);
      } catch (error) {
        console.error("Lỗi xác thực:", error);
        router.replace('/dang-nhap');
      }
    };

    checkAuth();
  }, [router]);

  // Màn hình chờ xác thực
  if (!isAuthorized) return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center">
      <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
      <p className="text-blue-400 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">
        Đang kiểm tra quyền truy cập...
      </p>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* SIDEBAR TÔNG DARK-BLUE SANG TRỌNG */}
      <aside className="w-72 bg-[#0f172a] fixed h-full z-20 flex flex-col p-6 shadow-2xl overflow-y-auto">
        <div className="mb-10 px-2">
          <h2 className="text-2xl font-black text-white italic tracking-tighter">
            Didong<span className="text-blue-400">QA</span> 
            <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-1 rounded ml-2 not-italic font-bold">STAFF</span>
          </h2>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-2">
            Đang trực: <span className="text-blue-300">{tenHienThi}</span>
          </p>
        </div>

        <nav className="flex-1 space-y-2">
          <MenuLink item={{ ten: 'Bảng điều khiển', path: '/nhanvien', icon: <LayoutDashboard size={18} /> }} active={pathname === '/nhanvien'} />
          
          <div className="pt-4 pb-2">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] ml-4 mb-2">Nghiệp vụ</p>
            <MenuLink item={{ ten: 'Xử lý đơn hàng', path: '/nhanvien/don-hang', icon: <ClipboardList size={18} /> }} active={pathname.includes('/nhanvien/don-hang')} />
            <MenuLink item={{ ten: 'Quản lý kho', path: '/nhanvien/kho', icon: <Boxes size={18} /> }} active={pathname.includes('/nhanvien/kho')} />
            <MenuLink item={{ ten: 'Khuyến mãi', path: '/nhanvien/khuyen-mai', icon: <TicketPercent size={18} /> }} active={pathname.includes('/nhanvien/khuyen-mai')} />
          </div>

          <div className="pt-4 pb-2">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] ml-4 mb-2">Báo cáo & Hỗ trợ</p>
            <MenuLink item={{ ten: 'Hỗ trợ khách', path: '/nhanvien/ho-tro', icon: <MessageSquare size={18} /> }} active={pathname.includes('/nhanvien/ho-tro')} />
            <MenuLink item={{ ten: 'Doanh thu', path: '/nhanvien/doanh-thu', icon: <BarChart3 size={18} /> }} active={pathname.includes('/nhanvien/doanh-thu')} />
          </div>
          
          <div className="pt-4 mt-4 border-t border-white/5">
            <MenuLink item={{ ten: 'Hồ sơ cá nhân', path: '/nhanvien/ho-so', icon: <UserPen size={18} /> }} active={pathname === '/nhanvien/ho-so'} />
          </div>
        </nav>

        {/* NÚT ĐĂNG XUẤT */}
        <div className="pt-6 border-t border-white/5">
           <button onClick={() => { localStorage.removeItem('user'); window.location.href='/dang-nhap'; }}
             className="w-full flex items-center gap-3 px-4 py-4 bg-rose-500/10 text-rose-400 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all group">
             <LogOut size={18} className="group-hover:translate-x-1 transition-transform" />
             Thoát hệ thống
           </button>
        </div>
      </aside>

      {/* VÙNG HIỂN THỊ NỘI DUNG (PAGE) */}
      <main className="flex-1 ml-72 p-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[92vh]">
          {children}
        </div>
      </main>
    </div>
  );
}

function MenuLink({ item, active }: { item: any, active: boolean }) {
  return (
    <Link href={item.path}
      className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
        active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40' 
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
      }`}>
      <div className="flex items-center gap-4">
        {item.icon}
        <span className="uppercase tracking-wide">{item.ten}</span>
      </div>
      {active && <ChevronRight size={16} />}
    </Link>
  );
}