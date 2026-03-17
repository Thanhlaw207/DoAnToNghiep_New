'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
// Import Modal sếp vừa tạo
import ModalThanhVien from '@/components/ModalThanhVien'; 

export default function TrangChu() {
  const [dsSanPham, setDsSanPham] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  // State để điều khiển ẩn hiện Modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // 1. Kiểm tra trạng thái đăng nhập
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (error) {
          console.error("Lỗi parse user:", error);
        }
      } else {
        // NẾU CHƯA ĐĂNG NHẬP: Đợi 3 giây rồi hiện Modal thông báo Smember
        const timer = setTimeout(() => {
          setIsModalOpen(true);
        }, 3000);
        return () => clearTimeout(timer);
      }
    }

    // 2. Lấy danh sách sản phẩm
    fetch('/api/san-pham')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setDsSanPham(data); })
      .catch(err => console.error("Lỗi lấy dữ liệu:", err))
      .finally(() => setLoading(false));
  }, []);

  // Hàm xử lý đăng xuất
  const handleDangXuat = () => {
    if (confirm("Bạn có chắc chắn muốn đăng xuất?")) {
      localStorage.removeItem('user');
      setUser(null);
      window.location.href = '/';
    }
  };

  const danh_muc = [
    { ten: 'Điện thoại', icon: '📱' },
    { ten: 'Máy tính', icon: '💻' },
    { ten: 'Âm thanh', icon: '🎧' },
    { ten: 'Đồng hồ', icon: '⌚' },
    { ten: 'Tablet', icon: '📟' },
    { ten: 'Phụ kiện', icon: '🖱️' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900">
      
      {/* --- HIỆN MODAL Ở ĐÂY --- */}
      <ModalThanhVien 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />

      {/* 1. THANH ĐIỀU HƯỚNG (NAVBAR) */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-xl z-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-black text-blue-600 tracking-tighter shrink-0 italic">
            DIDONG<span className="text-slate-900">QA</span>
          </Link>
          
          <div className="hidden md:flex flex-1 max-w-md mx-6 relative">
            <input 
              type="text" 
              placeholder="Bạn muốn tìm máy gì?" 
              className="w-full bg-slate-100/50 border border-transparent rounded-2xl py-2.5 px-10 text-sm focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            />
            <span className="absolute left-3.5 top-2.5 text-slate-400">🔍</span>
          </div>

          <nav className="flex items-center space-x-6">
            {user?.vai_tro === 'admin' && (
              <Link href="/admin" className="text-[11px] font-black text-white bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-100 uppercase">
                Quản trị
              </Link>
            )}

            <div className="flex items-center space-x-5 border-l pl-6 border-slate-200">
              <button className="relative text-xl hover:scale-110 transition">🛒</button>

              {user ? (
                <div className="group relative flex items-center gap-3 cursor-pointer">
                  <div className="text-right hidden sm:block">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Xin chào,</p>
                    <p className="text-[13px] font-bold text-slate-900">{user.ho_ten || 'Thành viên'}</p>
                  </div>
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full flex items-center justify-center font-black text-sm shadow-md border-2 border-white uppercase">
                    {user.ho_ten ? user.ho_ten.charAt(0) : 'U'}
                  </div>

                  <div className="absolute right-0 top-full pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                    <div className="bg-white border border-slate-100 shadow-2xl rounded-2xl p-2 min-w-[180px]">
                      <div className="px-4 py-3 border-b border-slate-50 mb-1 text-xs font-bold text-slate-500 truncate">
                         {user.email}
                      </div>
                      <button onClick={handleDangXuat} className="w-full text-left px-4 py-2.5 text-xs font-black text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                        ĐĂNG XUẤT
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link href="/dang-nhap" className="bg-slate-900 text-white px-6 py-2.5 rounded-2xl text-[11px] font-black hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 uppercase tracking-widest">
                  Đăng nhập
                </Link>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* 2. BANNER CHÍNH */}
      <section className="max-w-7xl mx-auto px-6 pt-6">
        <div className="relative h-[420px] bg-slate-900 rounded-[3rem] overflow-hidden group">
          <div className="absolute inset-0 opacity-70 bg-[url('https://www.apple.com/v/iphone-15-pro/c/images/overview/welcome/hero_endframe__ov6ewwmbzq6u_large.jpg')] bg-cover bg-center group-hover:scale-105 transition-transform duration-1000"></div>
          <div className="relative z-10 h-full flex flex-col justify-center pl-16 text-white bg-gradient-to-r from-black/60 to-transparent">
            <p className="text-blue-400 font-black text-xs tracking-[0.3em] uppercase mb-4 animate-pulse">Sản phẩm nổi bật</p>
            <h1 className="text-6xl font-black mb-4 leading-tight">iPhone 15 Pro</h1>
            <p className="text-slate-300 max-w-sm text-sm leading-relaxed mb-10 font-medium">
              Sức mạnh của Titan. Chip A17 Pro thay đổi cuộc chơi. Hiệu năng vô đối.
            </p>
            <div className="flex space-x-4">
              <button className="bg-white text-black px-10 py-4 rounded-full font-black text-sm hover:bg-blue-600 hover:text-white transition-all shadow-xl shadow-black/20">MUA NGAY</button>
              <button className="border border-white/30 backdrop-blur-md px-10 py-4 rounded-full font-black text-sm hover:bg-white/10 transition-all">CHI TIẾT</button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DANH MỤC */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-6">
          {danh_muc.map((dm) => (
            <div key={dm.ten} className="bg-white border border-slate-50 rounded-[2rem] p-6 flex flex-col items-center justify-center cursor-pointer hover:shadow-xl hover:shadow-blue-100/50 hover:-translate-y-1 transition-all group">
              <span className="text-3xl mb-3 group-hover:scale-125 transition-transform duration-300">{dm.icon}</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-blue-600">{dm.ten}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FLASH SALE */}
      <section className="max-w-7xl mx-auto px-6 mb-12">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-blue-200/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          <div className="text-center md:text-left z-10">
            <h2 className="text-white text-3xl font-black italic tracking-tighter flex items-center justify-center md:justify-start gap-3 uppercase">
              <span className="animate-bounce inline-block">⚡</span> Giờ vàng giá sốc
            </h2>
            <p className="text-blue-100 text-sm mt-2 font-medium">Giảm trực tiếp 1.000.000đ khi thanh toán qua QA-Pay</p>
          </div>
          <div className="flex items-center gap-6 mt-8 md:mt-0 z-10">
            <div className="flex gap-3 text-white">
              <div className="bg-black/20 backdrop-blur-md w-14 h-14 flex items-center justify-center rounded-2xl text-2xl font-black shadow-inner">02</div>
              <div className="bg-black/20 backdrop-blur-md w-14 h-14 flex items-center justify-center rounded-2xl text-2xl font-black shadow-inner">45</div>
            </div>
            <button className="bg-white text-blue-600 px-10 py-4 rounded-2xl font-black text-xs hover:scale-105 transition shadow-lg shadow-black/10 uppercase tracking-widest">Săn ngay</button>
          </div>
        </div>
      </section>

      {/* 5. DANH SÁCH SẢN PHẨM */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-black mb-10 flex items-center gap-4 uppercase italic">
          Gợi ý dành cho bạn <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
        </h2>
        
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-slate-100 h-80 rounded-[2.5rem]"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {dsSanPham.map((sp: any) => (
              <div key={sp.id_san_pham} className="group bg-white rounded-[2.5rem] p-5 border border-slate-50 hover:border-blue-100 transition-all duration-300 shadow-sm hover:shadow-2xl">
                <div className="bg-slate-50 rounded-[2rem] aspect-square flex items-center justify-center p-8 mb-6 group-hover:bg-white transition-colors relative overflow-hidden">
                  <img src={sp.hinh_anh} className="max-h-full object-contain group-hover:scale-110 transition-transform duration-500 z-10" alt={sp.ten_san_pham} />
                  <div className="absolute inset-0 bg-blue-50 opacity-0 group-hover:opacity-40 transition-opacity"></div>
                </div>
                <div className="px-2">
                  <h3 className="font-bold text-slate-800 text-sm line-clamp-2 h-10 group-hover:text-blue-600 transition-colors leading-relaxed">{sp.ten_san_pham}</h3>
                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-tighter mb-1">Giá sập sàn</p>
                      <span className="text-xl font-black text-slate-900 leading-none">
                        {Number(sp.gia_ban).toLocaleString('vi-VN')} <span className="text-[10px] underline">đ</span>
                      </span>
                    </div>
                    <button className="bg-slate-900 text-white w-11 h-11 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-lg shadow-slate-200">
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. FOOTER */}
      <footer className="bg-white border-t border-slate-100 pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 text-sm">
          <div>
            <h3 className="text-2xl font-black text-blue-600 mb-6 italic tracking-tighter uppercase">DidongQA.</h3>
            <p className="text-slate-400 leading-loose font-medium">Hệ thống phân phối thiết bị công nghệ chính hãng. Uy tín tạo nên thương hiệu, chất lượng làm nên sự tin tưởng.</p>
          </div>
          <div className="flex flex-col space-y-4">
            <p className="font-black text-slate-900 uppercase text-[10px] tracking-[0.2em] mb-2">Thông tin</p>
            <Link href="#" className="text-slate-500 hover:text-blue-600 transition-colors">Trung tâm bảo hành</Link>
            <Link href="#" className="text-slate-500 hover:text-blue-600 transition-colors">Chính sách trả góp 0%</Link>
            <Link href="#" className="text-slate-500 hover:text-blue-600 transition-colors">Vận chuyển siêu tốc</Link>
          </div>
          <div>
            <p className="font-black text-slate-900 uppercase text-[10px] tracking-[0.2em] mb-6">Đăng ký nhận ưu đãi</p>
            <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl">
              <input type="email" placeholder="Email của bạn" className="bg-transparent rounded-xl px-4 py-2 w-full outline-none text-xs font-bold" />
              <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black text-xs hover:bg-blue-600 transition-all">GỬI</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-24 pt-10 border-t border-slate-50 text-center">
          <p className="text-slate-300 text-[10px] font-black uppercase tracking-[0.4em]">© 2026 DIDONGQA STORE - ALL RIGHTS RESERVED</p>
        </div>
      </footer>
    </div>
  );
}