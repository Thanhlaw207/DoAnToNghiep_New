'use client';
import { useEffect, useState } from 'react';

export default function BangDieuKhienAdmin() {
  const [ten_admin, setTenAdmin] = useState('');
  const [dang_xac_thuc, setDangXacThuc] = useState(true);
  const [thong_ke, setThongKe] = useState({ tong: 0, con_hang: 0, doanh_thu: '0', gia_tri_kho: '0' });

  useEffect(() => {
    // Đặt flag để tránh redirect lại nhiều lần
    let isChecking = true;
    
    const kiem_tra_xac_thuc = () => {
      if (!isChecking) return;
      
      try {
        const du_lieu = localStorage.getItem('user');
        
        if (!du_lieu) {
          console.warn('⚠️ Không tìm thấy dữ liệu user trong localStorage');
          if (isChecking) window.location.href = '/dang-nhap';
          return;
        }

        const user = JSON.parse(du_lieu);
        const role_id = Number(user.id_vai_tro);
        console.log('✓ Tìm thấy user:', user.ho_ten, '| Role:', role_id);

        if (role_id !== 1) {
          console.warn('⚠️ User không phải admin, role_id:', role_id);
          if (isChecking) window.location.href = '/';
          return;
        }

        // Nếu là admin thì load dữ liệu
        console.log('✓ Xác thực admin thành công!');
        setTenAdmin(user.ho_ten);
        setDangXacThuc(false); // Set ngay khi admin hợp lệ
        lay_du_lieu_thong_ke(); // Load dữ liệu bất đồng bộ

      } catch (error) {
        console.error('❌ Lỗi xác thực admin:', error);
        if (isChecking) window.location.href = '/dang-nhap';
      }
    };

    // Thêm delay để đảm bảo localStorage sẵn sàng (300ms)
    const timer = setTimeout(() => {
      kiem_tra_xac_thuc();
    }, 300);

    return () => {
      isChecking = false;
      clearTimeout(timer);
    };
  }, []);

  const lay_du_lieu_thong_ke = async () => {
    try {
      console.log('🔄 Đang lấy dữ liệu thống kê...');
      const res = await fetch('/api/thong-ke', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!res.ok) {
        const error = await res.json();
        console.error('❌ Lỗi API thống kê:', res.status, error.error);
        return;
      }

      const data = await res.json();
      if (data.success) {
        console.log('✓ Cập nhật thống kê thành công:', data);
        setThongKe(data);
      } else {
        console.error('❌ API trả về lỗi:', data.error);
      }
    } catch (error) {
      console.error('❌ Lỗi fetch API thống kê:', error);
    }
  };

  if (dang_xac_thuc) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <main className="p-8 bg-slate-50 min-h-screen font-sans">
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight italic">DidongQA Dashboard</h1>
        <div className="flex items-center gap-3 bg-white p-2 px-4 rounded-full shadow-sm border">
          <span className="text-xs font-bold text-slate-500 uppercase">Chào sếp,</span>
          <span className="text-sm font-black text-indigo-600 uppercase tracking-tighter">{ten_admin}</span>
        </div>
      </header>
      
      {/* Nội dung Dashboard tiếp theo ở đây */}
      <div className="grid grid-cols-4 gap-6">
          {/* Các thẻ thống kê số liệu thực từ XAMPP */}
      </div>
    </main>
  );
}