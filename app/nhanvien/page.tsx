'use client';
import { ClipboardList, Boxes, MessageSquare, TrendingUp, RefreshCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function NhanVienDashboard() {
  const [stats, setStats] = useState({
    donHangMoi: 0,
    sapHetHang: 0,
    hoTroMoi: 0,
    doanhSo: '0 ₫'
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/nhanvien/thong-ke');
      
      // KIỂM TRA AN TOÀN: Xem server có trả về JSON không hay trả về trang HTML lỗi
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.error("Server không trả về JSON hợp lệ!");
        setLoading(false);
        return;
      }

      const result = await res.json();
      // Đảm bảo dữ liệu nhận được có thuộc tính data đầy đủ
      if (result.success && result.data) {
        setStats({
          donHangMoi: result.data.donHangMoi ?? 0,
          sapHetHang: result.data.sapHetHang ?? 0,
          hoTroMoi: result.data.hoTroMoi ?? 0,
          doanhSo: result.data.doanhSo ?? '0 ₫'
        });
      }
    } catch (error) {
      console.error("Lỗi lấy thống kê:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">
            Bảng làm việc <span className="text-blue-600">Nhân viên</span>
          </h1>
          <p className="text-slate-500 font-bold italic text-sm">Chào mừng bạn quay trở lại với DidongQA!</p>
        </div>
        <button 
          onClick={fetchStats} 
          className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-blue-600 transition-all shadow-sm"
          disabled={loading}
        >
          <RefreshCcw size={20} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Đơn hàng mới" count={stats.donHangMoi} color="bg-blue-500" icon={<ClipboardList />} />
        <StatCard title="Sắp hết hàng" count={stats.sapHetHang} color="bg-amber-500" icon={<Boxes />} />
        <StatCard title="Hỗ trợ mới" count={stats.hoTroMoi} color="bg-emerald-500" icon={<MessageSquare />} />
        <StatCard title="Doanh số" count={stats.doanhSo} color="bg-indigo-500" icon={<TrendingUp />} />
      </div>

      {/* Phần hiển thị nhanh danh sách cần xử lý */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm min-h-[300px]">
           <h3 className="font-black uppercase text-slate-700 text-sm mb-6 flex items-center gap-2">
             <div className="w-2 h-2 bg-blue-500 rounded-full"></div> Đơn hàng cần duyệt
           </h3>
           <div className="flex flex-col items-center justify-center h-48 text-center">
              <p className="text-slate-300 font-bold text-xs">
                {stats.donHangMoi > 0 ? `Có ${stats.donHangMoi} đơn hàng đang chờ duyệt.` : 'Hiện tại không có đơn hàng chờ xác nhận.'}
              </p>
           </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm min-h-[300px]">
           <h3 className="font-black uppercase text-slate-700 text-sm mb-6 flex items-center gap-2">
             <div className="w-2 h-2 bg-amber-500 rounded-full"></div> Thông báo kho
           </h3>
           <div className="flex flex-col items-center justify-center h-48 text-center">
              <p className="text-slate-300 font-bold text-xs">
                {stats.sapHetHang > 0 ? `Cảnh báo: Có ${stats.sapHetHang} sản phẩm sắp hết hàng!` : 'Kho hàng vẫn đang ở mức an toàn.'}
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, count, color, icon }: any) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
      <div className={`w-12 h-12 ${color} text-white rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-black text-slate-800">{count}</p>
    </div>
  );
}