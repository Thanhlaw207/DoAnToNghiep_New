'use client';
import { useState, useEffect } from 'react';

export default function QuanLySanPhamFull() {
  const [danh_sach, setDanhSach] = useState([]);
  const [dang_sua, setDangSua] = useState(false);
  const [form, setForm] = useState({ id_san_pham: '', ten_san_pham: '', gia_ban: '', hinh_anh: '', so_luong_kho: '' });

  const tai_du_lieu = async () => {
    const res = await fetch('/api/san-pham');
    const data = await res.json();
    setDanhSach(data);
  };

  useEffect(() => { tai_du_lieu(); }, []);

  // --- HÀM XỬ LÝ CHỌN ẢNH TỪ MÁY TÍNH ---
  const xu_ly_chon_anh = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Biến ảnh thành chuỗi Base64 để lưu vào DB
        setForm({ ...form, hinh_anh: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const xu_ly_luu = async (e: any) => {
    e.preventDefault();
    const phuong_thuc = dang_sua ? 'PUT' : 'POST';
    const res = await fetch('/api/san-pham', {
      method: phuong_thuc,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      alert(dang_sua ? "Đã cập nhật máy!" : "Đã nhập máy mới!");
      lam_moi_form();
      tai_du_lieu();
    }
  };

  const xu_ly_xoa = async (id: number) => {
    if (confirm("Sếp chắc chắn muốn xóa máy này khỏi kho chứ?")) {
      const res = await fetch('/api/san-pham', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) tai_du_lieu();
    }
  };

  const lam_moi_form = () => {
    setForm({ id_san_pham: '', ten_san_pham: '', gia_ban: '', hinh_anh: '', so_luong_kho: '' });
    setDangSua(false);
    // Reset ô chọn file (nếu cần)
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-black text-slate-800 mb-8">Điều hành Kho hàng</h1>

      {/* FORM CHI TIẾT */}
      <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm mb-8">
        <h2 className="text-sm font-bold uppercase text-blue-600 mb-4">{dang_sua ? 'Chỉnh sửa thông tin máy' : 'Nhập máy mới vào kho'}</h2>
        <form onSubmit={xu_ly_luu} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input 
              type="text" placeholder="Tên máy" value={form.ten_san_pham}
              className="p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-400 text-sm md:col-span-2"
              onChange={(e) => setForm({...form, ten_san_pham: e.target.value})} required
            />
            <input 
              type="number" placeholder="Giá bán" value={form.gia_ban}
              className="p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-400 text-sm"
              onChange={(e) => setForm({...form, gia_ban: e.target.value})} required
            />
            <input 
              type="number" placeholder="Số lượng" value={form.so_luong_kho}
              className="p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-400 text-sm"
              onChange={(e) => setForm({...form, so_luong_kho: e.target.value})} required
            />
          </div>

          <div className="flex items-center space-x-6 p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Hình ảnh sản phẩm (Từ máy tính)</label>
              <input 
                id="file-upload"
                type="file" 
                accept="image/*" 
                onChange={xu_ly_chon_anh}
                className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 cursor-pointer"
              />
            </div>
            {form.hinh_anh && (
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Xem trước</p>
                <img src={form.hinh_anh} className="w-16 h-16 object-contain rounded-lg border border-white shadow-sm bg-white" />
              </div>
            )}
          </div>

          <div className="flex space-x-2">
            <button className={`flex-1 p-3 rounded-lg font-bold text-white shadow-lg transition-all ${dang_sua ? 'bg-amber-500 shadow-amber-100' : 'bg-blue-600 shadow-blue-100'}`}>
              {dang_sua ? 'Cập nhật thay đổi' : 'Lưu sản phẩm vào kho'}
            </button>
            {dang_sua && <button type="button" onClick={lam_moi_form} className="p-3 bg-slate-200 rounded-lg font-bold text-slate-600">Hủy</button>}
          </div>
        </form>
      </div>

      {/* BẢNG CHI TIẾT */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f8faff] text-slate-500 font-bold border-b border-slate-100">
            <tr>
              <th className="p-4">Sản phẩm</th>
              <th className="p-4 text-center">Trạng thái</th>
              <th className="p-4 text-center">Giá niêm yết</th>
              <th className="p-4 text-center">Tồn</th>
              <th className="p-4 text-right">Quản lý</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {danh_sach.map((sp: any) => (
              <tr key={sp.id_san_pham} className="hover:bg-blue-50/10 transition-colors group">
                <td className="p-4 flex items-center space-x-3">
                  <div className="w-12 h-12 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-100 overflow-hidden">
                    <img src={sp.hinh_anh} className="w-10 h-10 object-contain group-hover:scale-110 transition-transform" />
                  </div>
                  <span className="font-bold text-slate-700">{sp.ten_san_pham}</span>
                </td>
                <td className="p-4 text-center">
                  <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${sp.so_luong_kho > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {sp.so_luong_kho > 0 ? 'Sẵn hàng' : 'Hết hàng'}
                  </span>
                </td>
                <td className="p-4 text-center font-bold text-blue-600">{Number(sp.gia_ban).toLocaleString()}đ</td>
                <td className="p-4 text-center font-medium text-slate-500">{sp.so_luong_kho}</td>
                <td className="p-4 text-right space-x-3">
                  <button onClick={() => { setForm(sp); setDangSua(true); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-blue-500 font-bold hover:underline">Sửa</button>
                  <button onClick={() => xu_ly_xoa(sp.id_san_pham)} className="text-slate-300 hover:text-rose-500 font-bold">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}