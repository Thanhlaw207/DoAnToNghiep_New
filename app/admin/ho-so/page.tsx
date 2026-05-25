'use client';
import { useState, useEffect } from 'react';
import { User, Mail, Phone, ShieldCheck, Briefcase, Camera, Save, Lock } from 'lucide-react';

export default function HoSoPage() {
  const [profile, setProfile] = useState({
    HoTen: '',
    Email: '',
    SoDienThoai: '',
    ChucVu: '',
    VaiTro: '',
    TenDangNhap: ''
  });
  const [loading, setLoading] = useState(true);

  // Lấy dữ liệu từ API
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/ho-so');
        const data = await res.json();
        // Kiểm tra dữ liệu để tránh lỗi render
        if (res.ok) {
          setProfile(data);
        }
      } catch (error) {
        console.error("Lỗi kết nối hồ sơ:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <div className="p-10 text-center font-bold text-slate-400">Đang tải thông tin...</div>;

  return (
    <div className="p-4 md:p-8 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header Hồ Sơ */}
        <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
                <User className="text-white" size={24} />
            </div>
            <div>
                <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Hồ sơ cá nhân</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Thông tin tài khoản hệ thống</p>
            </div>
        </div>
        
        <div className="bg-white rounded-[32px] shadow-xl shadow-slate-200/60 overflow-hidden border border-white relative">
          {/* Banner xanh đặc trưng */}
          <div className="h-40 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600"></div>
          
          <div className="px-6 md:px-12 pb-12">
            {/* Phần Avatar và Tên */}
            <div className="relative -mt-16 mb-8 flex items-end gap-6">
              <div className="relative group">
                <div className="w-32 h-32 bg-white rounded-[32px] shadow-2xl flex items-center justify-center border-[6px] border-white overflow-hidden">
                   <img 
                    src={`https://ui-avatars.com/api/?name=${profile.HoTen || 'User'}&background=0D8ABC&color=fff&size=128`} 
                    alt="avatar"
                    className="w-full h-full object-cover"
                   />
                </div>
                <button className="absolute bottom-2 right-2 p-2 bg-slate-900 text-white rounded-xl shadow-lg hover:scale-110 transition-transform">
                    <Camera size={16} />
                </button>
              </div>
              <div className="pb-2">
                {/* Thay đổi cách xưng hô theo yêu cầu của bạn */}
                <h2 className="text-2xl font-black text-slate-800">{profile.HoTen || 'Bạn chưa đặt tên'}</h2>
                <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-wider">
                    {profile.VaiTro || 'Thành viên'}
                </span>
              </div>
            </div>

            {/* Thông tin chi tiết đồng bộ với DB */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <ProfileItem label="Tên đăng nhập" value={profile.TenDangNhap} icon={<ShieldCheck size={18}/>} />
              <ProfileItem label="Email hệ thống" value={profile.Email} icon={<Mail size={18}/>} />
              <ProfileItem label="Số điện thoại" value={profile.SoDienThoai} icon={<Phone size={18}/>} />
              <ProfileItem label="Chức danh" value={profile.ChucVu} icon={<Briefcase size={18}/>} />
            </div>

            <div className="mt-12 flex flex-col md:flex-row gap-4">
                <button className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
                   <Save size={18} /> Lưu thay đổi
                </button>
                <button className="px-8 py-4 border-2 border-slate-100 text-slate-400 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                   <Lock size={18} /> Đổi mật khẩu
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileItem({ label, value, icon }: { label: string, value: string, icon: any }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black uppercase text-slate-400 ml-1 tracking-widest">{label}</label>
      <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-[20px] border border-slate-100 group hover:border-blue-200 transition-colors">
        <div className="text-blue-500 group-hover:scale-110 transition-transform">{icon}</div>
        <span className="font-bold text-slate-700">{value || '---'}</span>
      </div>
    </div>
  );
}