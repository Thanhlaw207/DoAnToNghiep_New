import ket_noi_db from '@/lib/db';
import { NextResponse } from 'next/server';

// 1. LẤY DANH SÁCH (READ)
export async function GET() {
  const db = await ket_noi_db();
  const [rows] = await db.execute('SELECT * FROM San_Pham ORDER BY id_san_pham DESC');
  return NextResponse.json(rows);
}

// 2. THÊM MỚI (CREATE)
export async function POST(request: Request) {
  const data = await request.json();
  const db = await ket_noi_db();
  await db.execute(
    'INSERT INTO San_Pham (ten_san_pham, gia_ban, hinh_anh, so_luong_kho) VALUES (?, ?, ?, ?)',
    [data.ten_san_pham, data.gia_ban, data.hinh_anh, data.so_luong_kho]
  );
  return NextResponse.json({ message: "Thêm thành công" });
}

// 3. CẬP NHẬT (UPDATE)
export async function PUT(request: Request) {
  const data = await request.json();
  const db = await ket_noi_db();
  await db.execute(
    'UPDATE San_Pham SET ten_san_pham=?, gia_ban=?, hinh_anh=?, so_luong_kho=? WHERE id_san_pham=?',
    [data.ten_san_pham, data.gia_ban, data.hinh_anh, data.so_luong_kho, data.id_san_pham]
  );
  return NextResponse.json({ message: "Sửa thành công" });
}

// 4. XÓA (DELETE)
export async function DELETE(request: Request) {
  const { id } = await request.json();
  const db = await ket_noi_db();
  await db.execute('DELETE FROM San_Pham WHERE id_san_pham = ?', [id]);
  return NextResponse.json({ message: "Đã xóa sản phẩm" });
}