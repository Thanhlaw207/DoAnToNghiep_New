'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, ArrowLeft, ShieldCheck, Truck, RefreshCw, Star, CreditCard, X, CheckCircle } from 'lucide-react';

interface ThuocTinhTrang {
  params: Promise<{ id: string }>;
}

export default function ChiTietSanPhamKhachHang({ params }: ThuocTinhTrang) {
  const dieuHuong = useRouter();
  
  // Giải nén params để lấy mã sản phẩm an toàn trong Next.js 16
  const thamSoDaGiaiNen = use(params);
  const maSanPhamCuaTrang = thamSoDaGiaiNen.id;

  const [sanPham, setSanPham] = useState<any>(null);
  const [dangTai, setDangTai] = useState(true);
  const [soLuongMua, setSoLuongMua] = useState(1);
  
  // Trạng thái cấu hình sản phẩm & Modal thanh toán
  const [mauSacDaChon, setMauSacDaChon] = useState('Tiêu chuẩn');
  const [moModalThanhToan, setMoModalThanhToan] = useState(false);
  const [thanhToanThanhCong, setThanhToanThanhCong] = useState(false);

  useEffect(() => {
    if (!maSanPhamCuaTrang) return;

    fetch(`/api/khach-hang/chi-tiet-san-pham/${maSanPhamCuaTrang}`)
      .then((phanHoi) => {
        if (!phanHoi.ok) {
          throw new Error(`Server trả về mã lỗi: ${phanHoi.status}`);
        }
        return phanHoi.json();
      })
      .then((duLieu) => {
        if (duLieu.success && duLieu.san_pham) {
          setSanPham(duLieu.san_pham);
        } else {
          alert(duLieu.error || "Không tìm thấy sản phẩm này");
          dieuHuong.push('/');
        }
      })
      .catch((loi) => {
        console.error("Lỗi lấy chi tiết:", loi);
        alert("Không thể tải dữ liệu sản phẩm. Vui lòng kiểm tra lại kết nối hệ thống!");
      })
      .finally(() => setDangTai(false));
  }, [maSanPhamCuaTrang, dieuHuong]);

  if (dangTai) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!sanPham) return null;

  // Tính toán tổng tiền hóa đơn tạm tính
  const tongTienTamTinh = Number(sanPham.GiaBan || 0) * soLuongMua;

  // Hàm xử lý khi nhấn Xác nhận mua ngay (Thanh toán trực tiếp)
  const xuLyThanhToan = (e: React.FormEvent) => {
    e.preventDefault();
    setThanhToanThanhCong(true);
    setTimeout(() => {
      setMoModalThanhToan(false);
      setThanhToanThanhCong(false);
      setSoLuongMua(1);
    }, 2500);
  };

  // Hàm xử lý Thêm vào giỏ hàng lưu xuống LocalStorage bằng tiếng Việt
  const xuLyThemVaoGioHang = () => {
    // 1. Lấy danh sách giỏ hàng hiện tại từ localStorage
    const gioHangHienTai = JSON.parse(localStorage.getItem('gio_hang') || '[]');

    // 2. Kiểm tra xem sản phẩm cùng màu này đã có trong giỏ hàng chưa
    const viTriSanPhamCu = gioHangHienTai.findIndex(
      (matHang: any) => matHang.MaSanPham === sanPham.MaSanPham && matHang.MauSac === mauSacDaChon
    );

    if (viTriSanPhamCu > -1) {
      // Đã sửa lỗi dấu cách ở đây: viết liền mạch biến soLuongMoiSauKhiCong
      const soLuongMoiSauKhiCong = gioHangHienTai[viTriSanPhamCu].SoLuongMua + soLuongMua;
      if (soLuongMoiSauKhiCong > Number(sanPham.SoLuongTon)) {
        alert(`Không thể thêm! Số lượng trong giỏ (${gioHangHienTai[viTriSanPhamCu].SoLuongMua}) + số lượng muốn thêm (${soLuongMua}) đã vượt quá số lượng tồn kho hiện tại (${sanPham.SoLuongTon}).`);
        return;
      }
      gioHangHienTai[viTriSanPhamCu].SoLuongMua = soLuongMoiSauKhiCong;
    } else {
      // Nếu chưa có, tạo đối tượng mặt hàng mới
      const matHangMoi = {
        MaSanPham: sanPham.MaSanPham,
        TenSanPham: sanPham.TenSanPham,
        GiaBan: sanPham.GiaBan,
        HinhAnh: sanPham.HinhAnh,
        ThuongHieu: sanPham.ThuongHieu,
        MauSac: mauSacDaChon,
        SoLuongMua: soLuongMua,
        SoLuongTonToiDa: sanPham.SoLuongTon
      };
      gioHangHienTai.push(matHangMoi);
    }

    // 3. Lưu lại giỏ hàng mới cập nhật
    localStorage.setItem('gio_hang', JSON.stringify(gioHangHienTai));
    
    // 4. Thông báo thành công
    alert(`Đã thêm thành công ${soLuongMua} sản phẩm vào giỏ hàng của bạn!`);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-12 px-4 md:px-8 font-sans text-slate-800 antialiased">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Nút quay lại */}
        <button 
          onClick={() => dieuHuong.back()} 
          className="group flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
          Quay lại danh sách
        </button>

        {/* Khối thông tin chi tiết sản phẩm */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-10 shadow-md shadow-slate-100/50 grid grid-cols-1 md:grid-cols-2 gap-12">
          
          {/* Bên trái: Hình ảnh sản phẩm */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-2xl aspect-square flex items-center justify-center p-8 border border-slate-200/60 relative group overflow-hidden">
            <img 
              src={sanPham.HinhAnh && (sanPham.HinhAnh.startsWith('data:') || sanPham.HinhAnh.startsWith('http')) 
                ? sanPham.HinhAnh 
                : 'https://placehold.co/500x500/f8fafc/64748b?text=DidongQA'} 
              alt={sanPham.TenSanPham || 'Sản phẩm'} 
              className="max-h-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300"
            />
            {Number(sanPham.SoLuongTon || 0) <= 0 && (
              <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-black px-3 py-1.5 rounded-lg shadow-sm uppercase tracking-wider">Hết hàng</span>
            )}
          </div>

          {/* Bên phải: Nội dung chi tiết */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full uppercase tracking-wider">
                  {sanPham.ThuongHieu || 'Premium'}
                </span>
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  {sanPham.TenDanhMuc || 'Thiết bị'}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                {sanPham.TenSanPham}
              </h1>

              {/* Đánh giá */}
              <div className="flex items-center gap-1.5 text-amber-400 text-sm font-bold">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, chiSo) => (
                    <Star key={chiSo} size={16} fill="currentColor" className="stroke-amber-400" />
                  ))}
                </div>
                <span className="text-slate-800 ml-1">5.0</span>
                <span className="text-slate-400 font-normal">|</span>
                <span className="text-blue-600 font-medium hover:underline cursor-pointer">99+ Đánh giá khách hàng</span>
              </div>

              {/* Khối hiển thị giá bán */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-5 rounded-2xl shadow-inner text-white">
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-1">Giá bán độc quyền tại DiDongQA</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-blue-400">
                    {Number(sanPham.GiaBan || 0).toLocaleString('vi-VN')}₫
                  </span>
                  <span className="text-xs text-slate-400 line-through">
                    {(Number(sanPham.GiaBan || 0) * 1.15).toLocaleString('vi-VN')}₫
                  </span>
                </div>
              </div>

              {/* Tùy chọn Màu sắc */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chọn màu sắc sản phẩm:</label>
                <div className="flex gap-2">
                  {['Titan Tự Nhiên', 'Đen huyền bí', 'Trắng tinh khôi'].map((mau) => (
                    <button
                      key={mau}
                      type="button"
                      onClick={() => setMauSacDaChon(mau)}
                      className={`px-3 py-1.5 text-xs font-bold border rounded-xl transition-all ${
                        mauSacDaChon === mau 
                          ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-sm' 
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mau}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-sm font-medium flex items-center gap-2">
                Trạng thái kho hàng:
                {Number(sanPham.SoLuongTon || 0) > 0 ? (
                  <span className="text-emerald-600 font-extrabold bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100">Còn hàng ({sanPham.SoLuongTon} máy)</span>
                ) : (
                  <span className="text-rose-500 font-extrabold bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-100">Tạm hết hàng</span>
                )}
              </p>
            </div>

            {/* Bảng điều khiển mua hàng */}
            <div className="space-y-4 pt-5 border-t border-slate-100">
              {Number(sanPham.SoLuongTon || 0) > 0 && (
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Số lượng:</span>
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50 shadow-sm">
                    <button 
                      type="button"
                      onClick={() => setSoLuongMua(truoc => Math.max(1, truoc - 1))}
                      className="px-3 py-1.5 hover:bg-slate-200 text-slate-600 font-bold transition-colors text-sm"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 bg-white font-black text-sm min-w-[45px] text-center text-slate-900">
                      {soLuongMua}
                    </span>
                    <button 
                      type="button"
                      onClick={() => setSoLuongMua(truoc => Math.min(Number(sanPham.SoLuongTon), truoc + 1))}
                      className="px-3 py-1.5 hover:bg-slate-200 text-slate-600 font-bold transition-colors text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Hai nút Thêm Giỏ Hàng & Thanh Toán */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  type="button"
                  onClick={xuLyThemVaoGioHang}
                  disabled={Number(sanPham.SoLuongTon || 0) <= 0}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-100 disabled:text-slate-400 text-slate-800 py-3.5 rounded-xl text-sm font-bold active:scale-[0.99] transition-all flex items-center justify-center gap-2 border border-slate-200"
                >
                  <ShoppingCart size={18} className="text-blue-600" /> Thêm vào giỏ hàng
                </button>
                
                <button 
                  type="button"
                  onClick={() => setMoModalThanhToan(true)}
                  disabled={Number(sanPham.SoLuongTon || 0) <= 0}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white py-3.5 rounded-xl text-sm font-black shadow-lg shadow-blue-600/10 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                  <CreditCard size={18} /> Mua ngay (Thanh toán)
                </button>
              </div>
            </div>

            {/* Khối cam kết dịch vụ */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center text-[11px] font-bold text-slate-500">
              <div className="flex flex-col items-center gap-1.5 p-2 bg-slate-50/80 rounded-xl border border-slate-100">
                <ShieldCheck size={18} className="text-blue-600" />
                <span>Chính hãng 100%</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-2 bg-slate-50/80 rounded-xl border border-slate-100">
                <Truck size={18} className="text-blue-600" />
                <span>Giao hỏa tốc 2h</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-2 bg-slate-50/80 rounded-xl border border-slate-100">
                <RefreshCw size={18} className="text-blue-600" />
                <span>Đổi lỗi 30 ngày</span>
              </div>
            </div>

          </div>
        </div>

        {/* Khối mô tả đặc điểm nổi bật */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-3 tracking-tight">Đặc điểm nổi bật & Thông số sản phẩm</h2>
          <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50/50 p-4 rounded-2xl border border-slate-100 font-medium">
            {sanPham.MoTa || "Hiện tại chưa có mô tả chi tiết từ nhà sản xuất cho dòng thiết bị này."}
          </div>
        </div>

      </div>

      {/* --- MODAL THANH TOÁN (HỘP THOẠI XÁC NHẬN) --- */}
      {moModalThanhToan && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header Modal */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard size={20} className="text-blue-400" />
                <h3 className="font-extrabold text-sm uppercase tracking-wide">Xác nhận thanh toán đơn hàng</h3>
              </div>
              <button 
                type="button"
                onClick={() => setMoModalThanhToan(false)} 
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Nội dung hóa đơn */}
            {thanhToanThanhCong ? (
              <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
                <CheckCircle size={48} className="text-emerald-500 animate-bounce" />
                <h4 className="text-lg font-bold text-slate-900">Thanh toán hoàn tất!</h4>
                <p className="text-xs text-slate-500">Hệ thống DiDongQA đang khởi tạo hóa đơn giao dịch...</p>
              </div>
            ) : (
              <form onSubmit={xuLyThanhToan} className="p-6 space-y-5">
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                  <p className="text-xs font-bold text-slate-800 line-clamp-1">{sanPham.TenSanPham}</p>
                  <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>Màu sắc: {mauSacDaChon}</span>
                    <span>Số lượng: x{soLuongMua}</span>
                  </div>
                  <div className="border-t border-slate-200/60 pt-2 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900">Tổng tiền thanh toán:</span>
                    <span className="text-base font-black text-blue-600">{tongTienTamTinh.toLocaleString('vi-VN')}₫</span>
                  </div>
                </div>

                {/* Form thông tin */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Họ và tên khách hàng</label>
                    <input required type="text" placeholder="Nguyễn Văn A" className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 bg-slate-50/50 font-medium" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Số điện thoại liên hệ</label>
                    <input required type="tel" placeholder="0912345678" className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 bg-slate-50/50 font-medium" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Địa chỉ nhận hàng hỏa tốc</label>
                    <textarea required rows={2} placeholder="Số nhà, Tên đường, Phường/Xã, Quận/Huyện" className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 bg-slate-50/50 font-medium resize-none"></textarea>
                  </div>
                </div>

                {/* Điều khiển Modal */}
                <div className="flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setMoModalThanhToan(false)} 
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 shadow-md shadow-blue-600/10 transition-colors"
                  >
                    Xác nhận mua ngay
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}