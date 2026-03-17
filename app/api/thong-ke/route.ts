import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    console.log('🔍 API thống kê: Đang lấy dữ liệu từ database...');
    
    // 1. Tổng số máy
    const [tong]: any = await pool.query('SELECT COUNT(*) as count FROM san_pham');
    console.log('✓ Tổng sản phẩm:', tong[0]?.count);
    
    // 2. Sẵn hàng (số lượng > 0)
    const [con]: any = await pool.query('SELECT COUNT(*) as count FROM san_pham WHERE so_luong_ton > 0');
    console.log('✓ Sản phẩm còn hàng:', con[0]?.count);
    
    // 3. Doanh thu (tổng tiền các đơn đã giao)
    const [dt]: any = await pool.query("SELECT SUM(tong_tien) as total FROM don_hang WHERE trang_thai = 'da_giao'");
    console.log('✓ Doanh thu:', dt[0]?.total);

    const tongSanPham = tong[0]?.count || 0;
    const sanPhamConHang = con[0]?.count || 0;
    const doanhThu = dt[0]?.total || 0;

    const response = {
      tong: tongSanPham,
      con_hang: sanPhamConHang,
      het_hang: tongSanPham - sanPhamConHang,
      doanh_thu: doanhThu > 0 ? doanhThu.toLocaleString('vi-VN') + ' đ' : '0 đ',
      gia_tri_kho: 'Đang tính...',
      success: true
    };

    console.log('✓ Trả về dữ liệu thống kê thành công');
    return NextResponse.json(response, { status: 200 });
    
  } catch (error: any) {
    console.error('❌ Lỗi API thống kê:', error.message);
    return NextResponse.json(
      { error: 'Lỗi lấy thống kê: ' + error.message, success: false },
      { status: 500 }
    );
  }
}