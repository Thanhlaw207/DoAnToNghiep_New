'use client';
import { useState, useEffect } from 'react';
import { 
  UserCog, Mail, Phone, ShieldCheck, Search, 
  RefreshCcw, Edit3, Trash2, X, Save, Plus, Briefcase, Key
} from 'lucide-react';

export default function QuanLyNhanVien() {
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // BỔ SUNG: State cho việc thêm mới
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStaff, setNewStaff] = useState({
    ho_ten: '',
    email: '',
    so_dien_thoai: '',
    vai_tro: 'NhanVien',
    mat_khau: ''
  });

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/nhan-vien');
      const data = await res.json();
      if (Array.isArray(data)) setStaff(data);
      else setStaff([]);
    } catch (err) {
      setStaff([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStaff(); }, []);

  // HÀM XỬ LÝ THÊM MỚI (GỌI ĐẾN POST)
  const handleAddStaff = async (e: any) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/nhan-vien', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStaff)
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewStaff({ ho_ten: '', email: '', so_dien_thoai: '', vai_tro: 'NhanVien', mat_khau: '' });
        fetchStaff();
        alert("Thêm nhân viên mới thành công!");
      }
    } catch (err) {
      alert("Lỗi khi thêm nhân viên!");
    }
  };

  const handleSaveEdit = async (e: any) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/nhan-vien', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingStaff)
      });
      if (res.ok) {
        setShowEditModal(false);
        fetchStaff();
        alert("Cập nhật thành công!");
      }
    } catch (err) {
      alert("Lỗi hệ thống!");
    }
  };

  const filteredStaff = staff.filter(s => 
    s.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-wide uppercase">Đội ngũ nhân sự</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Hệ thống quản trị DidongQA</p>
        </div>
        
        <div className="flex gap-3">
          {/* SỬA TẠI ĐÂY: Gán onClick để mở Modal thêm */}
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg shadow-blue-100"
          >
            <Plus size={16} /> Thêm nhân viên
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" placeholder="Tìm tên, email nhân viên..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-100 rounded-2xl text-sm w-72 outline-none shadow-sm focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>
      </div>

      {/* BẢNG DANH SÁCH (Giữ nguyên như cũ của sếp) */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
              <th className="px-8 py-6 text-center w-20">ID</th>
              <th className="px-6 py-6">Nhân viên</th>
              <th className="px-6 py-6">Liên hệ</th>
              <th className="px-6 py-6">Vai trò</th>
              <th className="px-6 py-6 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredStaff.map((s: any) => (
              <tr key={s.id} className="hover:bg-blue-50/30 transition-all group">
                <td className="px-8 py-6 text-center font-bold text-slate-300">#{s.id}</td>
                <td className="px-6 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black text-xs">
                      {s.ho_ten?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-black text-slate-700 text-sm">{s.ho_ten}</p>
                      <p className="text-[10px] text-blue-500 font-bold uppercase tracking-tighter italic">Nhân viên chính thức</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-6">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 flex items-center gap-2"><Mail size={12}/> {s.email}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-2"><Phone size={12}/> {s.so_dien_thoai || 'Chưa cập nhật'}</p>
                  </div>
                </td>
                <td className="px-6 py-6">
                  <span className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-100">
                    {s.vai_tro || 'NhanVien'}
                  </span>
                </td>
                <td className="px-6 py-6 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditingStaff({...s}); setShowEditModal(true); }} className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                      <Edit3 size={18} />
                    </button>
                    <button className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL THÊM NHÂN VIÊN MỚI (EM VIẾT THÊM CHO SẾP) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-lg p-10 shadow-2xl relative animate-in zoom-in duration-200">
            <button onClick={() => setShowAddModal(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900 transition-colors">
              <X size={24} />
            </button>
            
            <div className="mb-8">
              <h2 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">Thêm nhân sự mới</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Tạo tài khoản truy cập cho thành viên mới</p>
            </div>

            <form onSubmit={handleAddStaff} className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Họ và tên</label>
                <input required type="text" value={newStaff.ho_ten} onChange={(e) => setNewStaff({...newStaff, ho_ten: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>
              
              <div className="col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Email</label>
                <input required type="email" value={newStaff.email} onChange={(e) => setNewStaff({...newStaff, email: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>

              <div className="col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Mật khẩu</label>
                <input required type="password" value={newStaff.mat_khau} onChange={(e) => setNewStaff({...newStaff, mat_khau: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>

              <div className="col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Số điện thoại</label>
                <input type="text" value={newStaff.so_dien_thoai} onChange={(e) => setNewStaff({...newStaff, so_dien_thoai: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>

              <div className="col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Vai trò</label>
                <select value={newStaff.vai_tro} onChange={(e) => setNewStaff({...newStaff, vai_tro: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-blue-100 transition-all">
                  <option value="NhanVien">Nhân viên</option>
                  <option value="Admin">Admin</option>
                  <option value="Kho">Quản lý kho</option>
                </select>
              </div>

              <button className="col-span-2 mt-4 py-5 bg-blue-600 text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-slate-900 transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-100 group">
                <Plus size={18} /> Xác nhận thêm mới
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CẬP NHẬT (Giữ nguyên như cũ của sếp) */}
      {showEditModal && editingStaff && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-lg p-10 shadow-2xl relative animate-in zoom-in duration-200">
            <button onClick={() => setShowEditModal(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900 transition-colors">
              <X size={24} />
            </button>
            
            <div className="mb-8">
              <h2 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">Cập nhật nhân sự</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Chỉnh sửa thông tin thành viên DidongQA</p>
            </div>

            <form onSubmit={handleSaveEdit} className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Họ và tên nhân viên</label>
                <input type="text" value={editingStaff.ho_ten} onChange={(e) => setEditingStaff({...editingStaff, ho_ten: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>
              
              <div className="col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Email liên hệ</label>
                <input type="email" value={editingStaff.email} onChange={(e) => setEditingStaff({...editingStaff, email: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>

              <div className="col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Số điện thoại</label>
                <input type="text" value={editingStaff.so_dien_thoai || ''} onChange={(e) => setEditingStaff({...editingStaff, so_dien_thoai: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>

              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block ml-1">Phân quyền hệ thống</label>
                <select value={editingStaff.vai_tro || 'NhanVien'} onChange={(e) => setEditingStaff({...editingStaff, vai_tro: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-blue-100 transition-all">
                  <option value="NhanVien">Nhân viên bán hàng</option>
                  <option value="Admin">Quản trị viên</option>
                  <option value="Kho">Quản lý kho</option>
                </select>
              </div>

              <button className="col-span-2 mt-4 py-5 bg-slate-900 text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-blue-600 transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-200 group">
                <Save size={18} /> Lưu thông tin ngay
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}