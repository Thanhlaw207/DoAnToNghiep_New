'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, ShieldCheck, Truck, User, Phone, MapPin, FileText, CreditCard } from 'lucide-react';

export default function TrangGioHang() {
  const dieuHuong = useRouter();
  const [gioHang, setGioHang] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // State lưu thông tin nhận hàng
  const [thongTinGiaoHang, setThongTinGiaoHang] = useState({
    ten_nguoi_nhan: '',
    so_dien_thoai: '',
    dia_chi: '',
    ghi_chu: '',
    phuong_thuc: 'COD' // Đã thêm mặc định là COD
  });
  const [dangXuLyDatHang, setDangXuLyDatHang] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('user_info');
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          setThongTinGiaoHang(prev => ({ ...prev, ten_nguoi_nhan: parsedUser.HoTen || parsedUser.TenDangNhap || '' }));
        } catch (e) {
          console.error("Lỗi parse user:", e);
        }
      }

      const duLieuLuuTru = localStorage.getItem('gio_hang');
      if (duLieuLuuTru) {
        try {
          const parsedCart = JSON.parse(duLieuLuuTru);
          setGioHang(parsedCart);
          setSelectedItems(parsedCart.map((item: any) => item.MaSanPham));
        } catch (e) {
          console.error("Lỗi đọc giỏ hàng:", e);
        }
      }
    }
    setLoading(false);
  }, []);

  const luuLaiGioHang = (gioHangMoi: any[]) => {
    setGioHang(gioHangMoi);
    localStorage.setItem('gio_hang', JSON.stringify(gioHangMoi));
    window.dispatchEvent(new Event('cap_nhat_gio_hang'));
    const maSpHienTai = gioHangMoi.map(item => item.MaSanPham);
    setSelectedItems(prev => prev.filter(id => maSpHienTai.includes(id)));
  };

  const xuLyTichChonItem = (maSanPham: number) => {
    if (selectedItems.includes(maSanPham)) {
      setSelectedItems(selectedItems.filter(id => id !== maSanPham));
    } else {
      setSelectedItems([...selectedItems, maSanPham]);
    }
  };

  const xuLyTichChonTatCa = () => {
    if (selectedItems.length === gioHang.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(gioHang.map(item => item.MaSanPham));
    }
  };

  const thayDoiSoLuong = (maSanPham: number, luongThayDoi: number) => {
    const gioHangCapNhat = gioHang.map(item => {
      if (item.MaSanPham === maSanPham) {
        const soLuongMoi = (item.SoLuongMua || 1) + luongThayDoi;
        return { ...item, SoLuongMua: soLuongMoi < 1 ? 1 : soLuongMoi };
      }
      return item;
    });
    luuLaiGioHang(gioHangCapNhat);
  };

  const xoaSanPhanKhoiGio = (maSanPham: number) => {
    const gioHangSauXoa = gioHang.filter(item => item.MaSanPham !== maSanPham);
    luuLaiGioHang(gioHangSauXoa);
  };

  const cacSanPhamDuocChon = gioHang.filter(item => selectedItems.includes(item.MaSanPham));
  const tongTienHang = cacSanPhamDuocChon.reduce((tong, item) => tong + (Number(item.GiaBan || 0) * (item.SoLuongMua || 1)), 0);
  const phiVanChuyen = 0;
  const tongThanhToan = tongTienHang + phiVanChuyen;

  const xuLyDatHangThucTe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.id_nguoi_dung) {
      alert("Vui lòng đăng nhập lại để đặt hàng!"); 
      return; 
    }
    
    setDangXuLyDatHang(true);
    
    try {
      const response = await fetch('/api/tao-don-hang', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ma_nguoi_dung: user.id_nguoi_dung, 
          ...thongTinGiaoHang, // Đã bao gồm: ten, sdt, dia_chi, ghi_chu, phuong_thuc
          danh_sach_sp: cacSanPhamDuocChon
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      luuLaiGioHang(gioHang.filter(item => !selectedItems.includes(item.MaSanPham)));
      dieuHuong.push(`/thanh-toan/${data.maDonHang}`);

    } catch (error: any) {
      alert("Lỗi: " + error.message);
    } finally {
      setDangXuLyDatHang(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-400 tracking-wide">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => dieuHuong.push('/')}
              className="p-3 bg-white hover:bg-slate-50 rounded-2xl transition-all border border-slate-200/60 shadow-sm text-slate-600 group"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <div>
              <h1 className="text-2xl font-medium text-slate-900 tracking-tight sm:text-3xl normal-case">Giỏ hàng</h1>
              <p className="text-xs font-medium text-slate-400 mt-1 normal-case">Lưu trữ sản phẩm yêu thích và tùy chọn đặt mua</p>
            </div>
          </div>
          <div className="text-xs font-bold text-blue-600 bg-blue-50/80 border border-blue-100/50 px-4 py-2 rounded-2xl w-fit normal-case">
            Có {gioHang.length} món trong giỏ
          </div>
        </div>

        {gioHang.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-3xl p-12 text-center shadow-sm max-w-lg mx-auto my-12 flex flex-col items-center">
            <div className="w-20 h-20 bg-blue-50/60 text-blue-600 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
              <ShoppingBag size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight normal-case">Giỏ hàng trống trơn!</h3>
            <p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed font-medium normal-case">
              Hãy quay lại trang chủ và chọn cho mình các sản phẩm công nghệ ưng ý nhé.
            </p>
            <button onClick={() => dieuHuong.push('/')} className="mt-8 bg-blue-600 text-white font-extrabold text-xs px-8 py-3.5 rounded-2xl hover:bg-slate-900 transition-all normal-case">
              Khám phá sản phẩm ngay
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white border border-slate-200/50 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                <input 
                  type="checkbox"
                  checked={selectedItems.length === gioHang.length}
                  onChange={xuLyTichChonTatCa}
                  className="w-5 h-5 rounded border-slate-300 text-blue-600 cursor-pointer accent-blue-600"
                />
                <span className="text-xs font-bold text-slate-700 normal-case select-none cursor-pointer" onClick={xuLyTichChonTatCa}>
                  Chọn tất cả sản phẩm ({gioHang.length} mặt hàng)
                </span>
              </div>

              {gioHang.map((item) => {
                const isSelected = selectedItems.includes(item.MaSanPham);
                return (
                  <div 
                    key={item.MaSanPham} 
                    className={`bg-white border rounded-2xl p-5 shadow-sm transition-all duration-300 flex flex-col sm:flex-row items-center gap-4 ${
                      isSelected ? 'border-blue-200 bg-blue-50/10' : 'border-slate-200/50'
                    }`}
                  >
                    <input 
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => xuLyTichChonItem(item.MaSanPham)}
                      className="w-5 h-5 rounded border-slate-300 text-blue-600 cursor-pointer accent-blue-600 shrink-0"
                    />

                    <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-xl p-2 flex items-center justify-center shrink-0">
                      <img 
                        src={item.HinhAnh && (item.HinhAnh.startsWith('data:') || item.HinhAnh.startsWith('http')) 
                          ? item.HinhAnh 
                          : 'https://placehold.co/150x150/f8fafc/64748b?text=DidongQA'} 
                        alt={item.TenSanPham} 
                        className="max-h-full object-contain mix-blend-multiply"
                      />
                    </div>

                    <div className="flex-1 text-center sm:text-left min-w-0">
                      <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase bg-blue-50 px-2 py-0.5 rounded normal-case">
                        {item.ThuongHieu || 'Chính hãng'}
                      </span>
                      <h3 className="font-bold text-slate-800 text-sm truncate mt-2 normal-case">{item.TenSanPham}</h3>
                      <div className="flex items-baseline justify-center sm:justify-start gap-2 mt-1.5">
                        <span className="text-base font-black text-slate-900">{Number(item.GiaBan || 0).toLocaleString('vi-VN')}₫</span>
                        {item.SoLuongMua > 1 && (
                          <span className="text-xs text-slate-400 font-medium normal-case">(Tổng: {(Number(item.GiaBan || 0) * item.SoLuongMua).toLocaleString('vi-VN')}₫)</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center bg-slate-100/80 p-1.5 rounded-xl shrink-0">
                      <button onClick={() => thayDoiSoLuong(item.MaSanPham, -1)} className="p-1.5 bg-white text-slate-600 rounded-lg shadow-sm" disabled={item.SoLuongMua <= 1}>
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-xs font-black text-slate-800">{item.SoLuongMua || 1}</span>
                      <button onClick={() => thayDoiSoLuong(item.MaSanPham, 1)} className="p-1.5 bg-white text-slate-600 rounded-lg shadow-sm">
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="sm:border-l sm:border-slate-100 sm:pl-2 shrink-0">
                      <button onClick={() => xoaSanPhanKhoiGio(item.MaSanPham)} className="p-2 text-slate-400 hover:text-rose-600 rounded-xl">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-4 lg:sticky top-24">
              
              <form onSubmit={xuLyDatHangThucTe} className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm space-y-4">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 normal-case">
                  Thông tin nhận hàng
                </h2>
                
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase normal-case">Tên người nhận hàng *</label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      placeholder="Nhập tên người nhận..."
                      value={thongTinGiaoHang.ten_nguoi_nhan}
                      onChange={e => setThongTinGiaoHang({...thongTinGiaoHang, ten_nguoi_nhan: e.target.value})}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase normal-case">Số điện thoại nhận hàng *</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input 
                      type="tel" 
                      required
                      placeholder="Nhập số điện thoại liên hệ..."
                      value={thongTinGiaoHang.so_dien_thoai}
                      onChange={e => setThongTinGiaoHang({...thongTinGiaoHang, so_dien_thoai: e.target.value})}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase normal-case">Địa chỉ giao hàng *</label>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      placeholder="Số nhà, tên đường, phường, quận..."
                      value={thongTinGiaoHang.dia_chi}
                      onChange={e => setThongTinGiaoHang({...thongTinGiaoHang, dia_chi: e.target.value})}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase normal-case">Ghi chú đơn hàng (nếu có)</label>
                  <div className="relative">
                    <FileText size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Giao giờ hành chính, gọi trước khi đến..."
                      value={thongTinGiaoHang.ghi_chu}
                      onChange={e => setThongTinGiaoHang({...thongTinGiaoHang, ghi_chu: e.target.value})}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

                {/* Phương thức thanh toán mới */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase normal-case">Phương thức thanh toán *</label>
                  <div className="relative">
                    <CreditCard size={14} className="absolute left-3 top-3 text-slate-400" />
                    <select 
                      required
                      value={thongTinGiaoHang.phuong_thuc}
                      onChange={e => setThongTinGiaoHang({...thongTinGiaoHang, phuong_thuc: e.target.value})}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-slate-800 appearance-none"
                    >
                      <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                      <option value="The">Thẻ tín dụng / ATM</option>
                      <option value="ChuyenKhoan">Chuyển khoản ngân hàng</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex justify-between text-xs font-bold text-slate-400 normal-case">
                    <span>Số món đã chọn:</span>
                    <span className="text-blue-600">{selectedItems.length} sản phẩm</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-slate-400 normal-case">
                    <span>Tổng số tiền hàng:</span>
                    <span className="text-slate-800">{tongTienHang.toLocaleString('vi-VN')}₫</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold items-end pt-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider normal-case">Thành tiền cần trả:</span>
                    <span className="text-xl font-black text-blue-600 tracking-tight">{tongThanhToan.toLocaleString('vi-VN')}₫</span>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={dangXuLyDatHang || selectedItems.length === 0}
                  className="w-full bg-blue-600 text-white font-black text-xs py-4 rounded-2xl hover:bg-slate-900 transition-all shadow-lg shadow-blue-600/10 disabled:opacity-50 uppercase tracking-wider normal-case"
                >
                  {dangXuLyDatHang ? 'Đang tạo đơn hàng...' : `Xác nhận đặt đơn hàng (${selectedItems.length})`}
                </button>
              </form>

              <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={16} className="text-blue-400" />
                  <p className="text-[11px] font-bold text-slate-200 normal-case">Cam kết 100% chính hãng DidongQA</p>
                </div>
                <div className="flex items-center gap-3">
                  <Truck size={16} className="text-blue-400" />
                  <p className="text-[11px] font-bold text-slate-200 normal-case">Giao hàng siêu tốc miễn phí</p>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}