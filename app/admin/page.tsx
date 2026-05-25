'use client';
import { useEffect, useState, useCallback } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Package, 
  AlertCircle, 
  TrendingUp, 
  Coins, 
  LogOut,
  Search
} from 'lucide-react'; // Sếp cài thêm: npm i lucide-react

export default function BangDieuKhienAdmin() {
  const [ten_admin, setTenAdmin] = useState('');
  const [dang_xac_thuc, setDangXacThuc] = useState(true);
  const [san_pham, setSanPhan] = useState([]);
  const [thong_ke, setThongKe] = useState({ 
    tong_may: 0, 
    het_hang: 0, 
    doanh_thu: 0, 
    gia_tri_kho: 0 
  });

  const lay_du_lieu_admin = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/tong-quan');
      const data = await res.json();
      if (data.success) {
        setThongKe(data.thong_ke);
        setSanPhan(data.danh_sach);
      }
    } catch (error) {
      console.error('Lỗi kết nối API Admin:', error);
    }
  }, []);

  useEffect(() => {
  const du_lieu = localStorage.getItem('user_info');
  
  if (!du_lieu) {
    console.log("Không tìm thấy user_info trong LocalStorage");
    window.location.href = '/dang-nhap';
    return;
  }

  try {
    const user = JSON.parse(du_lieu);
    
    // BƯỚC 1: Debug để xem cấu trúc thật của 'user'
    console.log("Dữ liệu user lấy được:", user); 
    
    // BƯỚC 2: Dùng toán tử OR (||) để bắt mọi trường hợp viết hoa/viết thường
    const vai_tro = user.vai_tro || user.VaiTro || user.vaitro; 
    
    console.log("Vai trò tìm thấy là:", vai_tro); // Xem nó có ra 'Admin' không

    if (vai_tro !== 'Admin') {
      alert("Sếp không có quyền Admin!");
      window.location.href = '/';
      return;
    }

    setTenAdmin(user.ho_ten || user.HoTen || "Sếp");
    setDangXacThuc(false);
    lay_du_lieu_admin();
  } catch (e) {
    console.error("Lỗi parse dữ liệu:", e);
    window.location.href = '/dang-nhap';
  }
}, [lay_du_lieu_admin]);

  const handleXoa = async (id: number, ten: string) => {
    if (!confirm(`Sếp có chắc muốn xóa máy "${ten}" không?`)) return;
    try {
      const res = await fetch('/api/san-pham', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if ((await res.json()).success) {
        lay_du_lieu_admin();
      }
    } catch (error) {
      alert("Lỗi khi xóa rồi sếp!");
    }
  };

  if (dang_xac_thuc) return <LoadingScreen />;

  return (
    <main className="min-h-screen bg-[#f1f5f9] flex">
      {/* SIDEBAR TỐI GIẢN */}
      <aside className="w-20 lg:w-64 bg-slate-900 h-screen sticky top-0 flex flex-col items-center lg:items-start py-8 transition-all">
        <div className="px-6 mb-12">
          <h1 className="text-white font-black text-2xl italic hidden lg:block">Didong<span className="text-indigo-400">QA</span></h1>
          <div className="lg:hidden w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-black italic">QA</div>
        </div>
        
        <nav className="flex-1 w-full px-4 space-y-2">
          <MenuBtn icon={<Package size={20}/>} label="Kho hàng" active />
          <MenuBtn icon={<TrendingUp size={20}/>} label="Doanh thu" />
          <MenuBtn icon={<Plus size={20}/>} label="Nhập hàng" />
        </nav>

        <button 
          onClick={() => { localStorage.clear(); window.location.href = '/dang-nhap'; }}
          className="w-full flex items-center gap-4 px-8 py-4 text-slate-400 hover:text-rose-400 transition-colors"
        >
          <LogOut size={20}/>
          <span className="font-bold text-sm hidden lg:block uppercase tracking-widest">Thoát</span>
        </button>
      </aside>

      <div className="flex-1 p-6 lg:p-10">
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Hệ thống quản trị</h2>
            <p className="text-slate-500 text-sm font-medium">Chào sếp, <span className="text-indigo-600 font-bold">{ten_admin}</span>! Chúc sếp ngày mới tốt lành.</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 px-4 rounded-2xl shadow-sm border border-slate-200">
            <Search className="text-slate-400" size={18} />
            <input type="text" placeholder="Tìm tên máy..." className="bg-transparent outline-none text-sm font-medium w-40 lg:w-60" />
          </div>
        </header>

        {/* THẺ THỐNG KÊ */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard title="Tổng Sản Phẩm" value={thong_ke.tong_may} icon={<Package className="text-blue-600"/>} color="bg-blue-50" />
          <StatCard title="Hết Hàng" value={thong_ke.het_hang} icon={<AlertCircle className="text-rose-600"/>} color="bg-rose-50" />
          <StatCard title="Giá Trị Kho" value={Number(thong_ke.gia_tri_kho).toLocaleString() + 'đ'} icon={<Coins className="text-emerald-600"/>} color="bg-emerald-50" />
          <StatCard title="Doanh Thu" value={Number(thong_ke.doanh_thu).toLocaleString() + 'đ'} icon={<TrendingUp className="text-indigo-600"/>} color="bg-indigo-50" />
        </div>

        {/* BẢNG DỮ LIỆU */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-6 lg:p-8 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tighter">Sản phẩm hiện có</h3>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 px-6 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg shadow-indigo-100">
              <Plus size={16} /> Thêm máy
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50">
                  <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Thông tin máy</th>
                  <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Giá bán</th>
                  <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Kho</th>
                  <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Trạng thái</th>
                  <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {san_pham.map((item: any) => (
                  <tr key={item.MaSanPham} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-6">
                      <p className="font-bold text-slate-800 text-sm">{item.TenSanPham}</p>
                      <p className="text-[10px] font-bold text-slate-400">ID: #{item.MaSanPham}</p>
                    </td>
                    <td className="p-6">
                      <span className="font-black text-indigo-600">{Number(item.GiaBan || 0).toLocaleString()}đ</span>
                    </td>
                    <td className="p-6 font-bold text-slate-600 text-sm">{item.SoLuong}</td>
                    <td className="p-6">
                      {renderStatus(item.SoLuong)}
                    </td>
                    <td className="p-6 text-right space-x-2">
                      <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Edit3 size={18}/></button>
                      <button 
                        onClick={() => handleXoa(item.MaSanPham, item.TenSanPham)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}

// COMPONENTS HỖ TRỢ (NÊN TÁCH FILE NẾU DỰ ÁN LỚN)
function StatCard({ title, value, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 flex items-center gap-5">
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center shadow-sm`}>{icon}</div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
        <p className="text-xl font-black text-slate-800 tracking-tighter">{value}</p>
      </div>
    </div>
  );
}

function MenuBtn({ icon, label, active = false }: any) {
  return (
    <button className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
      {icon} <span className="hidden lg:block">{label}</span>
    </button>
  );
}

const renderStatus = (sl: number) => {
  if (sl <= 0) return <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase">Cháy hàng</span>;
  if (sl < 10) return <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase">Sắp hết</span>;
  return <span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase">Sẵn hàng</span>;
};

function LoadingScreen() {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 gap-4">
      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Đang bảo mật kết nối...</p>
    </div>
  );
}