'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const dieu_huong = useRouter();
  const duong_dan_hien_tai = usePathname();
  const [ten_admin, setTenAdmin] = useState('');

  useEffect(() => {
    try {
      const du_lieu = localStorage.getItem('user');
      
      if (!du_lieu) {
        console.warn('⚠️ Admin Layout: Không tìm thấy user trong localStorage');
        dieu_huong.push('/dang-nhap');
        return;
      }

      const nguoi_dung = JSON.parse(du_lieu);
      const role_id = Number(nguoi_dung.id_vai_tro);
      
      console.log('✓ Admin Layout: Tìm thấy user:', nguoi_dung.ho_ten, '| Role:', role_id);

      if (role_id !== 1) {
        console.warn('⚠️ Admin Layout: User không phải admin, role_id:', role_id);
        dieu_huong.push('/');
        return;
      }

      console.log('✓ Admin Layout: Xác thực thành công');
      setTenAdmin(nguoi_dung.ho_ten);
    } catch (error) {
      console.error('❌ Admin Layout: Lỗi xác thực:', error);
      dieu_huong.push('/dang-nhap');
    }
  }, [dieu_huong]);

  const menu = [
    { ten: 'Tổng quan', path: '/admin' },
    { ten: 'Sản phẩm', path: '/admin/san-pham' },
    { ten: 'Đơn hàng', path: '/admin/don-hang' },
    { ten: 'Người dùng', path: '/admin/nguoi-dung' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* SIDEBAR CỐ ĐỊNH */}
      <aside className="w-64 bg-[#f4f9ff] border-r border-blue-100 flex flex-col fixed h-full">
        <div className="p-6 border-b border-blue-100">
          <h2 className="text-xl font-bold text-blue-700">DidongQA Admin</h2>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {menu.map((item) => (
            <button
              key={item.path}
              onClick={() => dieu_huong.push(item.path)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                duong_dan_hien_tai === item.path 
                ? 'bg-blue-600 text-white' 
                : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {item.ten}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-blue-100">
          <button 
            onClick={() => { 
              localStorage.removeItem('user'); 
              dieu_huong.push('/dang-nhap'); 
            }}
            className="w-full p-2.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-200"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* NỘI DUNG CHÍNH (Sẽ thay đổi tùy trang) */}
      <div className="flex-1 ml-64">
        {children}
      </div>
    </div>
  );
}