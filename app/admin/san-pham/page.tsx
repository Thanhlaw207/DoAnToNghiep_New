'use client';
import { useState, useEffect } from 'react';
import { 
  Plus, Search, RefreshCcw, MoreVertical, 
  Package, DollarSign, Layers, Image as ImageIcon, 
  Edit3, Trash2, X, CheckCircle2, AlertCircle 
} from 'lucide-react';

export default function QuanLySanPham() {
  const [danh_sach, setDanhSach] = useState([]);
  const [dang_sua, setDangSua] = useState(false);
  const [dang_tai, setDangTai] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Khởi tạo form chuẩn theo cấu trúc dữ liệu database
  const giá_trị_gốc_form = { 
    MaSanPham: '', 
    MaDanhMuc: '', 
    TenSanPham: '', 
    ThuongHieu: 'Apple', 
    GiaBan: '', 
    SoLuongTon: '', 
    MoTa: '', 
    HinhAnh: '' 
  };

  const [form, setForm] = useState(giá_trị_gốc_form);

  // 1. TẢI DỮ LIỆU: Đã sửa về đúng ngõ API thực tế /api/san-pham
  const tai_du_lieu = async () => {
    try {
      setDangTai(true);
      const res = await fetch('/api/san-pham');
      const data = await res.json();
      if (data.success) {
        // Đọc đúng mảng danh_sach mà API route trả về
        setDanhSach(data.danh_sach || []);
      }
    } catch (error) {
      console.error("Lỗi fetch dữ liệu sản phẩm:", error);
    } finally {
      setDangTai(false);
    }
  };

  useEffect(() => { tai_du_lieu(); }, []);

  // 2. LỌC TÌM KIẾM
  const filteredProducts = danh_sach.filter((sp: any) => 
    sp.TenSanPham?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sp.ThuongHieu?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 3. XỬ LÝ LƯU (THÊM / SỬA)
  const xu_ly_luu = async (e: any) => {
    e.preventDefault();
    const phuong_thuc = dang_sua ? 'PUT' : 'POST';
    
    const payload = {
      ...form,
      MaDanhMuc: Number(form.MaDanhMuc),
      GiaBan: Number(form.GiaBan),      
      SoLuongTon: Number(form.SoLuongTon)
    };

    try {
      const res = await fetch('/api/san-pham', {
        method: phuong_thuc,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        alert(dang_sua ? "Cập nhật sản phẩm thành công!" : "Thêm sản phẩm mới thành công!");
        setForm(giá_trị_gốc_form);
        setDangSua(false);
        tai_du_lieu(); // Kéo lại dữ liệu để bảng bên phải tự động nạp máy mới
      } else {
        alert("Lỗi từ hệ thống: " + data.error);
      }
    } catch (error) { 
      alert("Lỗi kết nối đến server!"); 
    }
  };

  // 4. XỬ LÝ XÓA
  const xu_ly_xoa = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa thiết bị này?")) return;
    try {
      const res = await fetch('/api/san-pham', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ MaSanPham: id })
      });
      const data = await res.json();
      if (data.success) {
        alert("Xóa thiết bị thành công!");
        tai_du_lieu();
      } else {
        alert("Không thể xóa: " + data.error);
      }
    } catch (error) { 
      alert("Lỗi hệ thống!"); 
    }
  };

  return (
    <div className="space-y-6 p-2">
      {/* HEADER TÌM KIẾM */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Quản lý kho hàng</h1>
          <p className="text-sm text-slate-500 font-medium">Hệ thống quản lý xuất nhập tồn DidongQA</p>
        </div>
        
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Tìm tên máy, thương hiệu..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none w-72 shadow-sm transition-all"
            />
          </div>
          <button onClick={tai_du_lieu} className="p-2.5 bg-white border border-slate-200 rounded-xl hover:text-blue-600 shadow-sm transition-all">
            <RefreshCcw size={20} className={dang_tai ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="flex gap-6 items-start">
        {/* FORM NHẬP LIỆU */}
        <aside className="w-[380px] bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 sticky top-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-blue-600">
              {dang_sua ? 'Cập nhật thiết bị' : 'Thiết lập máy mới'}
            </h2>
            {dang_sua && (
              <button type="button" onClick={() => { setDangSua(false); setForm(giá_trị_gốc_form); }}>
                <X size={18} className="text-slate-400 hover:text-rose-500" />
              </button>
            )}
          </div>

          <form onSubmit={xu_ly_luu} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Tên sản phẩm</label>
              <input 
                type="text" value={form.TenSanPham}
                className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold text-slate-700"
                onChange={(e) => setForm({...form, TenSanPham: e.target.value})} required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Danh mục</label>
                <select 
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-3 outline-none focus:ring-2 focus:ring-blue-500 text-xs font-bold text-slate-700"
                  value={form.MaDanhMuc}
                  onChange={(e) => setForm({...form, MaDanhMuc: e.target.value})} 
                  required
                >
                  <option value="">Chọn loại hàng</option>
                  <option value="DM001">Điện thoại</option>
                  <option value="DM002">Máy tính</option>
                  <option value="DM003">Âm thanh</option>
                  <option value="DM004">Đồng hồ</option>
                  <option value="DM005">Tablet</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Tồn kho</label>
                <input 
                  type="number" value={form.SoLuongTon}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold text-slate-700"
                  onChange={(e) => setForm({...form, SoLuongTon: e.target.value})} required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Giá bán niêm yết (₫)</label>
              <input 
                type="number" value={form.GiaBan}
                className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500 font-black text-lg text-blue-600"
                onChange={(e) => setForm({...form, GiaBan: e.target.value})} required
              />
            </div>

            <div className="space-y-1.5">
               <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Ảnh thiết bị</label>
               <div className="border-2 border-dashed border-slate-100 rounded-3xl p-4 bg-slate-50 flex flex-col items-center justify-center relative group min-h-[140px] transition-all hover:bg-slate-100">
                  {form.HinhAnh ? (
                    <img src={form.HinhAnh} className="w-24 h-24 object-contain drop-shadow-2xl" alt="Preview" />
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <ImageIcon size={24} className="text-slate-300" />
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Tải ảnh lên</span>
                    </div>
                  )}
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e:any) => {
                    if(e.target.files?.[0]) {
                      const reader = new FileReader();
                      reader.onloadend = () => setForm({...form, HinhAnh: reader.result as string});
                      reader.readAsDataURL(e.target.files[0]);
                    }
                  }} />
               </div>
            </div>

            <button type="submit" className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-lg ${
              dang_sua ? 'bg-amber-500 text-white shadow-amber-200' : 'bg-slate-900 text-white shadow-slate-200'
            } hover:-translate-y-1 active:scale-95`}>
              {dang_sua ? 'Xác nhận cập nhật' : 'Thêm vào kho hàng'}
            </button>
          </form>
        </aside>

        {/* BẢNG DANH SÁCH */}
        <main className="flex-1 bg-white border border-slate-100 rounded-[2.5rem] shadow-xl shadow-slate-200/50 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sản phẩm</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Tồn kho</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Giá bán</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {dang_tai ? (
                <tr><td colSpan={5} className="p-24 text-center text-[10px] font-black text-blue-500 animate-pulse uppercase tracking-[0.4em]">Đang đồng bộ kho...</td></tr>
              ) : filteredProducts.map((sp: any) => (
                <tr key={sp.MaSanPham} className="group hover:bg-blue-50/30 transition-all">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl border border-slate-100 bg-white p-2 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                        {/* Phòng trường hợp HinhAnh bị lỗi hoặc trống, hiển thị mã màu hoặc icon thay thế */}
                        <img 
                          src={sp.HinhAnh && sp.HinhAnh.startsWith('data:') ? sp.HinhAnh : 'https://placehold.co/100x100/f8fafc/64748b?text=QA'} 
                          className="max-h-full object-contain rounded-lg" 
                          alt="product" 
                        />
                      </div>
                      <div>
                        <p className="font-bold text-slate-700 text-sm tracking-tight">{sp.TenSanPham}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">ID: QA-{sp.MaSanPham}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-[9px] font-black text-slate-500 bg-slate-100 px-3 py-1 rounded-lg uppercase">
                      {sp.TenDanhMuc || 'Chưa phân loại'}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className={`text-sm font-black ${sp.SoLuongTon < 5 ? 'text-rose-500' : 'text-slate-700'}`}>
                        {sp.SoLuongTon}
                      </span>
                      {sp.SoLuongTon < 5 ? (
                        <span className="text-[8px] font-black text-rose-500 uppercase flex items-center gap-1">
                          <AlertCircle size={10} /> Sắp hết
                        </span>
                      ) : (
                        <span className="text-[8px] font-black text-emerald-500 uppercase flex items-center gap-1">
                          <CheckCircle2 size={10} /> Sẵn sàng
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right font-black text-slate-800 text-sm">
                    {Number(sp.GiaBan).toLocaleString('vi-VN')}₫
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2">
                      <button 
                        type="button"
                        onClick={() => { setForm(sp); setDangSua(true); }}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-100"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        type="button"
                        onClick={() => xu_ly_xoa(sp.MaSanPham)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!dang_tai && filteredProducts.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center gap-3 opacity-20">
              <Package size={48} />
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">Kho hàng trống</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}