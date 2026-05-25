'use client';
import { useState, useEffect } from 'react';
import { Mail, ShieldCheck, Search, RefreshCcw, Edit3, Trash2, X, Save } from 'lucide-react';

export default function QuanLyNguoiDung() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/nguoi-dung');
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSaveEdit = async (e: any) => {
    e.preventDefault();
    const res = await fetch('/api/nguoi-dung', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingUser)
    });
    if (res.ok) {
      setShowEditModal(false);
      fetchUsers();
      alert("Cập nhật thành công!");
    } else alert("Lỗi cập nhật hệ thống!");
  };

  const handleXoa = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa tài khoản này?")) return;
    await fetch('/api/nguoi-dung', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    fetchUsers();
  };

  const filteredUsers = users.filter(u => 
    u.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-800">QUẢN LÝ KHÁCH HÀNG</h1>
        <div className="flex gap-4">
          <input 
            placeholder="Tìm kiếm..." 
            className="px-4 py-2 rounded-xl border border-slate-200 outline-none"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchUsers} className="p-2 bg-white rounded-xl shadow-sm border"><RefreshCcw size={20}/></button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
            <tr>
              <th className="px-6 py-4">Khách hàng</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Trạng thái</th>
              <th className="px-6 py-4 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map(user => (
              <tr key={user.id} className="hover:bg-slate-50/50">
                <td className="px-6 py-4 font-bold">{user.ho_ten}</td>
                <td className="px-6 py-4 text-slate-600">{user.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${user.trang_thai === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {user.trang_thai === 'Active' ? 'Còn hoạt động' : 'Không hoạt động'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => { setEditingUser(user); setShowEditModal(true); }} className="text-blue-500 mr-4"><Edit3 size={16}/></button>
                  <button onClick={() => handleXoa(user.id)} className="text-red-500"><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEditModal && editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSaveEdit} className="bg-white p-8 rounded-3xl w-full max-w-sm space-y-4 shadow-2xl">
            <h2 className="font-black text-lg">Chỉnh sửa thông tin</h2>
            <input className="w-full p-3 bg-slate-100 rounded-xl outline-none" value={editingUser.ho_ten} onChange={e => setEditingUser({...editingUser, ho_ten: e.target.value})} />
            <select className="w-full p-3 bg-slate-100 rounded-xl outline-none" value={editingUser.trang_thai} onChange={e => setEditingUser({...editingUser, trang_thai: e.target.value})}>
              <option value="Active">Còn hoạt động</option>
              <option value="Inactive">Không hoạt động</option>
            </select>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowEditModal(false)} className="w-full py-3 bg-slate-200 rounded-xl font-bold">Hủy</button>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}