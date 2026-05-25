'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, FolderTree } from 'lucide-react';

export default function QuanLyDanhMuc() {
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  
  // Khởi tạo state tránh lỗi "uncontrolled"
  const [formData, setFormData] = useState({
    ten_danh_muc: '',
    mo_ta: '',
    danh_muc_cha_id: ''
  });

  // 1. Lấy dữ liệu từ API
  const fetchCategories = async () => {
    const res = await fetch('/api/danh-muc');
    const data = await res.json();
    setCategories(data);
  };

  useEffect(() => { fetchCategories(); }, []);

  // 2. Xử lý Thêm/Sửa
  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingCategory ? 'PUT' : 'POST';
    const body = editingCategory ? { ...formData, id: editingCategory.id } : formData;

    const res = await fetch('/api/danh-muc', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setIsModalOpen(false);
      setEditingCategory(null);
      setFormData({ ten_danh_muc: '', mo_ta: '', danh_muc_cha_id: '' });
      fetchCategories();
    }
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <FolderTree className="text-blue-600" /> QUẢN LÝ DANH MỤC
        </h1>
        <button 
          onClick={() => { setIsModalOpen(true); setEditingCategory(null); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-200"
        >
          <Plus size={20} /> THÊM DANH MỤC
        </button>
      </div>

      {/* Bảng hiển thị */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[11px] uppercase tracking-wider">
              <th className="p-4 font-semibold">ID</th>
              <th className="p-4 font-semibold">Tên danh mục</th>
              <th className="p-4 font-semibold">Mô tả</th>
              <th className="p-4 font-semibold">Danh mục cha</th>
              <th className="p-4 font-semibold text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {categories.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                <td className="p-4 text-slate-400 font-medium text-sm">#{item.id}</td>
                <td className="p-4 font-bold text-slate-700">{item.ten_danh_muc}</td>
                <td className="p-4 text-slate-500 text-sm">{item.mo_ta || '---'}</td>
                <td className="p-4">
                  <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs font-semibold">
                    {item.ten_danh_muc_cha || 'Gốc'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => { 
                        setEditingCategory(item); 
                        setFormData({ 
                          ten_danh_muc: item.ten_danh_muc, 
                          mo_ta: item.mo_ta || '', 
                          danh_muc_cha_id: item.danh_muc_cha_id || '' 
                        }); 
                        setIsModalOpen(true); 
                      }}
                      className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                    >
                      <Edit size={18} />
                    </button>
                    <button className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL THÊM/SỬA */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-white">
            <div className="p-8">
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter mb-1">
                {editingCategory ? 'Cập nhật danh mục' : 'Thêm danh mục mới'}
              </h2>
              <p className="text-slate-400 text-xs mb-6 uppercase font-bold tracking-widest">Thiết lập phân loại cho sản phẩm</p>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Tên danh mục</label>
                  <input 
                    type="text" 
                    required
                    value={formData.ten_danh_muc}
                    onChange={(e) => setFormData({...formData, ten_danh_muc: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-xl p-4 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Ví dụ: Điện thoại, Phụ kiện..."
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Mô tả</label>
                  <textarea 
                    value={formData.mo_ta}
                    onChange={(e) => setFormData({...formData, mo_ta: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-xl p-4 text-sm font-semibold text-slate-700 h-24 focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Danh mục cha</label>
                  <select 
                    value={formData.danh_muc_cha_id}
                    onChange={(e) => setFormData({...formData, danh_muc_cha_id: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-xl p-4 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all appearance-none"
                  >
                    <option value="">Không có (Là danh mục gốc)</option>
                    {categories.map(c => (
                      c.id !== editingCategory?.id && (
                        <option key={c.id} value={c.id}>{c.ten_danh_muc}</option>
                      )
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    HỦY BỎ
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] bg-blue-600 py-4 rounded-2xl text-sm font-black text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 uppercase tracking-tighter"
                  >
                    {editingCategory ? 'Lưu thay đổi' : 'Xác nhận thêm'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}