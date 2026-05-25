'use client';
import { useEffect, useState } from 'react';
import { Search, AlertTriangle, RefreshCw, Box, Layers } from 'lucide-react';

export default function QuanLyKhoPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/nhanvien/kho');
      const result = await res.json();
      if (result.success) {
        setProducts(result.data);
      }
    } catch (error) {
      console.error("Lỗi load kho:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInventory(); }, []);

  const filteredProducts = products.filter((p: any) => 
    p.TenSanPham?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.ThuongHieu?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Tiêu đề & Làm mới */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-800 italic tracking-tighter">
            Hệ thống <span className="text-blue-600">Kho hàng</span>
          </h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em]">Hệ quản trị DidongQA • Kiểm kê thời gian thực</p>
        </div>
        <button 
          onClick={fetchInventory}
          className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-2xl font-bold text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          LÀM MỚI DỮ LIỆU
        </button>
      </div>

      {/* Tìm kiếm nhanh */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
          <input 
            type="text" 
            placeholder="Tìm kiếm theo tên máy hoặc thương hiệu (iPhone, Samsung...)" 
            className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-50 rounded-2xl outline-none focus:border-blue-200 transition-all font-semibold shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="bg-white border-2 border-slate-50 rounded-2xl flex items-center justify-center gap-3 px-4 shadow-sm">
           <Box size={20} className="text-blue-500" />
           <span className="font-black text-slate-700">{products.length}</span>
           <span className="text-[10px] font-bold text-slate-400 uppercase">Sản phẩm</span>
        </div>
      </div>

      {/* Bảng danh sách hàng hóa */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/50">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Thông tin sản phẩm</th>
              <th className="px-6 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Phân loại</th>
              <th className="px-6 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Tồn kho</th>
              <th className="px-6 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Giá niêm yết</th>
              <th className="px-6 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-24 text-center">
                  <div className="inline-block w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Đang kết nối Database...</p>
                </td>
              </tr>
            ) : filteredProducts.map((p: any) => (
              <tr key={p.MaSanPham} className="hover:bg-blue-50/30 transition-all group">
                <td className="px-8 py-5">
                  <p className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors">{p.TenSanPham}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Hãng: {p.ThuongHieu || 'Chưa rõ'}</p>
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2 text-slate-500 font-bold text-xs">
                    <Layers size={14} />
                    {p.TenDanhMuc}
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className={`flex items-center justify-center gap-2 font-black text-lg ${p.SoLuongTon < 10 ? 'text-rose-500' : 'text-slate-700'}`}>
                    {p.SoLuongTon}
                    {p.SoLuongTon < 10 && <AlertTriangle size={16} className="animate-bounce" />}
                  </div>
                  {p.SoLuongTon < 10 && <p className="text-[9px] text-rose-400 font-bold text-center uppercase tracking-tighter">Sắp hết hàng</p>}
                </td>
                <td className="px-6 py-5 font-black text-blue-600 italic text-lg">
                  {new Intl.NumberFormat('vi-VN').format(p.GiaBan)}đ
                </td>
                <td className="px-6 py-5">
                  <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    p.SoLuongTon > 0 
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                    : 'bg-rose-50 text-rose-600 border border-rose-100'
                  }`}>
                    {p.SoLuongTon > 0 ? '● Còn hàng' : '✕ Hết hàng'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}