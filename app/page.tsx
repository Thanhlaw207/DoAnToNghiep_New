'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ModalThanhVien from '@/components/ModalThanhVien'; 
import { 
  Smartphone, Laptop, Headset, 
  Watch, Tablet, MousePointer2, Eye, Box 
} from 'lucide-react';

export default function TrangChu() {
  const [dsSanPham, setDsSanPham] = useState<any[]>([]);
  const [dsDanhMuc, setDsDanhMuc] = useState<any[]>([]); // State lưu danh mục động từ API của bạn
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [activeDanhMuc, setActiveDanhMuc] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      console.log("--- Bắt đầu tải dữ liệu ---");

      // 1. Tải Sản Phẩm (Độc lập)
      try {
        const resSp = await fetch('/api/san-pham');
        const dataSanPham = await resSp.json();
        console.log("Dữ liệu sản phẩm trả về:", dataSanPham);
        
        if (dataSanPham.success && Array.isArray(dataSanPham.danh_sach)) {
          setDsSanPham(dataSanPham.danh_sach);
        } else if (Array.isArray(dataSanPham)) {
          setDsSanPham(dataSanPham);
        }
      } catch (err) {
        console.error("Lỗi khi tải sản phẩm:", err);
      }

      // 2. Tải Danh Mục (Độc lập)
      try {
        const resDm = await fetch('/api/danh-muc');
        const dataDanhMuc = await resDm.json();
        console.log("Dữ liệu danh mục trả về:", dataDanhMuc);
        
        if (Array.isArray(dataDanhMuc)) {
          setDsDanhMuc(dataDanhMuc);
        }
      } catch (err) {
        console.error("Lỗi khi tải danh mục:", err);
      }

      setLoading(false); // Đảm bảo luôn tắt loading
    };

    fetchData();
  }, []);

  // Hàm tự động gán Icon tương ứng theo `ten_danh_muc` từ API của bạn
  const layIconTheoTenDanhMuc = (tenDanhMuc: string) => {
    if (!tenDanhMuc) return <Box size={20} />;
    const tenLower = tenDanhMuc.toLowerCase();
    if (tenLower.includes('điện thoại') || tenLower.includes('phone')) return <Smartphone size={20} />;
    if (tenLower.includes('máy tính') || tenLower.includes('laptop') || tenLower.includes('pc')) return <Laptop size={20} />;
    if (tenLower.includes('âm thanh') || tenLower.includes('tai nghe') || tenLower.includes('loa')) return <Headset size={20} />;
    if (tenLower.includes('đồng hồ') || tenLower.includes('watch')) return <Watch size={20} />;
    if (tenLower.includes('tablet') || tenLower.includes('ipad')) return <Tablet size={20} />;
    if (tenLower.includes('phụ kiện') || tenLower.includes('chuột') || tenLower.includes('bàn phím')) return <MousePointer2 size={20} />;
    return <Box size={20} />; // Icon mặc định cho các danh mục khác
  };

  // Bộ lọc sản phẩm thông minh (Khớp với trường `id` danh mục từ API của bạn)
  const sanPhamHienThi = dsSanPham.filter(sp => {
    const matchDanhMuc = activeDanhMuc ? sp.MaDanhMuc === activeDanhMuc : true;
    const matchSearch = sp.TenSanPham?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        sp.ThuongHieu?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchDanhMuc && matchSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50/50 font-sans text-slate-800">
      <ModalThanhVien isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* 2. HERO BANNER */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        <div className="relative h-[380px] bg-slate-900 rounded-3xl overflow-hidden shadow-lg">
          <img 
            src="https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=2000" 
            className="absolute inset-0 w-full h-full object-cover opacity-50" 
            alt="Banner công nghệ"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/30 to-transparent"></div>
          <div className="relative z-10 h-full flex flex-col justify-center pl-8 md:pl-16 text-white max-w-xl space-y-4">
            <span className="text-blue-400 font-bold text-xs uppercase tracking-wider">Phiên bản giới hạn 2026</span>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
              Chạm vào công nghệ <br />Thay đổi tương lai
            </h1>
            <p className="text-slate-300 text-sm font-medium leading-relaxed">
              Sở hữu những thiết kế đột phá và hiệu năng mạnh mẽ nhất tại hệ thống DidongQA chính hãng.
            </p>
            <div className="flex gap-3 pt-2">
              <button className="bg-white text-slate-900 px-6 py-3 rounded-xl font-bold text-xs hover:bg-blue-600 hover:text-white transition-colors shadow-md">Mua ngay</button>
              <button className="bg-white/10 backdrop-blur-sm text-white border border-white/20 px-6 py-3 rounded-xl font-bold text-xs hover:bg-white/20 transition-colors">Xem review</button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES FILTER BAR (ĐÃ ĐỒNG BỘ THEO API CỦA BẠN) */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1.5 h-5 bg-blue-600 rounded-full"></div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Danh mục sản phẩm</h2>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {dsDanhMuc.length > 0 ? (
            dsDanhMuc.map((dm) => (
              <button 
                key={dm.id} // Khớp với trường `id` trong câu lệnh SQL SELECT của bạn
                onClick={() => setActiveDanhMuc(activeDanhMuc === dm.id ? null : dm.id)}
                className={`p-4 rounded-2xl border flex items-center gap-3 transition-all ${
                  activeDanhMuc === dm.id 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100 -translate-y-0.5' 
                    : 'bg-white border-slate-200/60 hover:border-blue-300 hover:shadow-sm text-slate-700'
                }`}
              >
                <div className={`p-2 rounded-xl ${activeDanhMuc === dm.id ? 'bg-white/20 text-white' : 'bg-slate-50 text-blue-600'}`}>
                  {layIconTheoTenDanhMuc(dm.ten_danh_muc)} {/* Khớp với trường `ten_danh_muc` từ SQL */}
                </div>
                <span className="text-sm font-semibold">{dm.ten_danh_muc}</span>
              </button>
            ))
          ) : (
            <p className="text-xs text-slate-400 col-span-full">Đang tải danh mục hàng...</p>
          )}
        </div>
      </section>

      {/* 4. PRODUCT GRID */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pb-20">
        <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {activeDanhMuc ? dsDanhMuc.find(d => d.id === activeDanhMuc)?.ten_danh_muc : 'Sản phẩm mới nhất'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Danh sách thiết bị công nghệ dành cho bạn</p>
          </div>
          {activeDanhMuc && (
            <button onClick={() => setActiveDanhMuc(null)} className="text-xs font-bold text-blue-600 hover:text-blue-700">Xem tất cả</button>
          )}
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white h-80 rounded-2xl border border-slate-100 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {sanPhamHienThi.length > 0 ? sanPhamHienThi.map((sp: any) => (
              <div key={sp.MaSanPham} className="group bg-white rounded-2xl p-4 border border-slate-200/60 hover:border-blue-200 transition-all duration-300 shadow-sm hover:shadow-md flex flex-col justify-between relative">
                
                {/* Vùng ảnh */}
                <div className="bg-slate-50 rounded-xl aspect-square flex items-center justify-center p-6 mb-4 group-hover:bg-blue-50/20 transition-colors relative overflow-hidden">
                  <img 
                    src={sp.HinhAnh && (sp.HinhAnh.startsWith('data:') || sp.HinhAnh.startsWith('http')) 
                      ? sp.HinhAnh 
                      : 'https://placehold.co/300x300/f8fafc/64748b?text=DidongQA'} 
                    className="max-h-full object-contain group-hover:scale-105 transition-transform duration-300" 
                    alt={sp.TenSanPham} 
                  />
                  {Number(sp.SoLuongTon || 0) <= 0 && (
                    <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">Hết hàng</span>
                  )}
                </div>
                
                {/* Thông tin */}
                <div className="flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <span className="text-[11px] font-bold text-blue-600 tracking-wide uppercase">{sp.ThuongHieu || 'Apple'}</span>
                    <h3 className="font-bold text-slate-800 text-sm mt-0.5 line-clamp-2 min-h-[2.5rem] group-hover:text-blue-600 transition-colors normal-case">
                      {sp.TenSanPham}
                    </h3>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-medium">Giá bán chính hãng</span>
                      <span className="text-base font-extrabold text-slate-900 tracking-tight">
                        {Number(sp.GiaBan || 0).toLocaleString('vi-VN')}₫
                      </span>
                    </div>

                    <Link 
                      href={`/khach-hang/chi-tiet-san-pham/${sp.MaSanPham}`}
                      className="p-2.5 bg-slate-50 text-slate-500 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                    >
                      <Eye size={16} />
                    </Link>

                  </div>
                </div>

              </div>
            )) : (
              <div className="col-span-full py-24 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-400 font-medium text-sm">Không tìm thấy sản phẩm nào phù hợp với bộ lọc.</p>
                <button onClick={() => {setActiveDanhMuc(null); setSearchTerm('');}} className="mt-4 bg-slate-900 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-blue-600 transition-colors">Đặt lại bộ lọc</button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5. FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col items-center space-y-6">
          <h3 className="text-xl font-bold text-blue-600 tracking-tight">Didong<span className="text-slate-900">QA.</span></h3>
          <div className="flex gap-8">
            {['Sản phẩm', 'Chính sách', 'Liên hệ', 'Tuyển dụng'].map(item => (
              <button key={item} className="text-xs font-semibold text-slate-400 hover:text-blue-600 transition-colors">{item}</button>
            ))}
          </div>
          <div className="w-full max-w-md h-px bg-slate-100"></div>
          <p className="text-slate-400 text-xs">© 2026 DidongQA Technology - Mua sắm an tâm</p>
        </div>
      </footer>
    </div>
  );
}