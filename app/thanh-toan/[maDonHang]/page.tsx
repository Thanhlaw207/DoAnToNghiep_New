'use client';
import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Loader2, ShieldCheck, ArrowLeft, ReceiptText, 
  User, Phone, MapPin, Wallet, CheckCircle2 
} from 'lucide-react';

export default function TrangThanhToan({ params }: { params: Promise<{ maDonHang: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params); // Unwrap promise
  const maDonHang = resolvedParams?.maDonHang;

  const [phuongThuc, setPhuongThuc] = useState('COD');
  const [dangXuLy, setDangXuLy] = useState(false);
  const [donHang, setDonHang] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 1. Chặn ngay nếu mã đơn hàng không hợp lệ
    if (!maDonHang || maDonHang === 'undefined') {
      setError("Mã đơn hàng không hợp lệ.");
      setLoading(false);
      return;
    }

    // 2. Fetch dữ liệu
    const fetchDonHang = async () => {
      try {
        const res = await fetch(`/api/don-hang/${maDonHang}`);
        const data = await res.json();
        
        if (res.ok) {
          setDonHang(data);
        } else {
          setError(data.error || "Không tìm thấy đơn hàng");
        }
      } catch (err) {
        console.error("Lỗi fetch:", err);
        setError("Lỗi kết nối server");
      } finally {
        setLoading(false);
      }
    };
    
    fetchDonHang();
  }, [maDonHang]);

  const xuLyThanhToan = async () => {
    setDangXuLy(true);
    try {
      const res = await fetch('/api/thanh-toan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maDonHang, phuongThuc })
      });
      const data = await res.json();
      
      if (data.success) {
        router.push('/don-hang-thanh-cong');
      } else {
        alert("Lỗi: " + (data.error || "Thanh toán thất bại"));
      }
    } catch (e) {
      alert("Không thể xử lý thanh toán, vui lòng thử lại.");
    } finally {
      setDangXuLy(false);
    }
  };

  // --- MÀN HÌNH LOADING ---
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="animate-spin text-blue-600 mb-4 mx-auto" size={48} />
          <p className="text-slate-500 font-bold">Đang tải hoá đơn...</p>
        </div>
      </div>
    );
  }

  // --- MÀN HÌNH LỖI (CHẶN UNDEFINED Ở ĐÂY) ---
  if (error || !donHang) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md text-center border border-rose-100">
          <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Thông báo</h2>
          <p className="text-slate-500 mb-6">{error || "Đơn hàng không tồn tại."}</p>
          <button 
            onClick={() => router.push('/gio-hang')} 
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all"
          >
            Quay lại giỏ hàng
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#f8fafc] py-12 px-4">
      <div className="max-w-5xl mx-auto">
        
        {/* Nút quay lại */}
        <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-all mb-8 font-bold">
          <ArrowLeft size={18} /> Quay lại
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* CỘT TRÁI: THÔNG TIN HOÁ ĐƠN (60%) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                  <ReceiptText size={24} />
                </div>
                <h2 className="text-2xl font-black text-slate-900">Chi tiết hoá đơn</h2>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mã đơn hàng</p>
                    <p className="font-mono text-blue-600 font-bold text-lg">#{maDonHang}</p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Trạng thái</p>
                    <span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-xs font-black uppercase">Chờ thanh toán</span>
                  </div>
                </div>

                <hr className="border-slate-50" />

                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                      <User size={18} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase">Người nhận</p>
                      <p className="text-slate-800 font-bold">{donHang?.TenNguoiNhan || 'Đang cập nhật...'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                      <Phone size={18} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase">Số điện thoại</p>
                      <p className="text-slate-800 font-bold">{donHang?.SoDienThoai || 'Đang cập nhật...'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase">Địa chỉ giao hàng</p>
                      <p className="text-slate-800 font-bold leading-relaxed">{donHang?.DiaChiGiao || 'Đang cập nhật...'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Banner cam kết */}
            <div className="bg-blue-600 rounded-3xl p-6 text-white flex items-center justify-between overflow-hidden relative group">
              <div className="relative z-10">
                <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mb-1">An tâm mua sắm</p>
                <h3 className="text-xl font-black">DidongQA Bảo Mật 100%</h3>
              </div>
              <ShieldCheck size={80} className="absolute -right-4 -bottom-4 text-blue-500 opacity-50 group-hover:scale-110 transition-transform" />
            </div>
          </div>

          {/* CỘT PHẢI: PHƯƠNG THỨC THANH TOÁN (40%) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 rounded-[32px] p-8 text-white shadow-xl">
              <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest mb-2">Tổng tiền cần thanh toán</p>
              <h2 className="text-4xl font-black tracking-tight text-blue-400 mb-8">
                {Number(donHang?.TongTien || 0).toLocaleString('vi-VN')}₫
              </h2>

              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-400 mb-4 flex items-center gap-2">
                  <Wallet size={14} /> Chọn phương thức thanh toán
                </p>
                
                {[
                  { id: 'COD', name: 'Tiền mặt khi nhận hàng', desc: 'Thanh toán khi shipper giao tới' },
                  { id: 'VNPAY', name: 'Ví VNPAY / Ngân hàng', desc: 'Giảm thêm 2% tối đa 100k' },
                  { id: 'MOMO', name: 'Ví Điện Tử MoMo', desc: 'Nhanh chóng, bảo mật cao' }
                ].map((item) => (
                  <label 
                    key={item.id} 
                    className={`block p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      phuongThuc === item.id 
                      ? 'border-blue-500 bg-blue-500/10' 
                      : 'border-slate-800 hover:border-slate-700 bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        phuongThuc === item.id ? 'border-blue-500 bg-blue-500' : 'border-slate-600'
                      }`}>
                        {phuongThuc === item.id && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <input type="radio" className="hidden" name="pt" value={item.id} checked={phuongThuc === item.id} onChange={() => setPhuongThuc(item.id)} />
                      <div>
                        <p className={`font-bold text-sm ${phuongThuc === item.id ? 'text-white' : 'text-slate-300'}`}>{item.name}</p>
                        <p className="text-[10px] text-slate-500">{item.desc}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              <button 
                onClick={xuLyThanhToan}
                disabled={dangXuLy}
                className="w-full mt-10 bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-2xl transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-3 disabled:opacity-50 uppercase tracking-wider text-sm"
              >
                {dangXuLy ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                {dangXuLy ? 'Đang xác nhận...' : 'Xác nhận thanh toán'}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}