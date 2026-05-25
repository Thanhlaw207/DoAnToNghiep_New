'use client';
import React, { useEffect, useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { 
  DollarSign, ShoppingBag, Users, Activity, 
  ArrowUpRight, ArrowDownRight, Package, TrendingUp 
} from 'lucide-react';

// Dữ liệu giả lập cho biểu đồ
const dataSales = [
  { name: 'JAN', revenue: 4000 },
  { name: 'FEB', revenue: 3000 },
  { name: 'MAR', revenue: 2000 },
  { name: 'APR', revenue: 2780 },
  { name: 'MAY', revenue: 5890 },
  { name: 'JUN', revenue: 2390 },
  { name: 'JUL', revenue: 3490 },
  { name: 'AUG', revenue: 4000 },
];

export default function TongQuanPage() {
  const [stats, setStats] = useState({
    tong_may: 0,
    het_hang: 0,
    gia_tri_kho: 0,
    doanh_thu: 0
  });

  // Gọi API lấy dữ liệu thực tế từ route.ts sếp vừa viết
  useEffect(() => {
    fetch('/api/tong-quan')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStats(data.thong_ke);
        }
      });
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* 1. HEADER CHÀO MỪNG */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Hệ thống quản trị</h1>
          <p className="text-slate-400 font-medium">Chào sếp, chúc sếp một ngày làm việc hiệu quả!</p>
        </div>
        <div className="bg-blue-600 text-white px-6 py-3 rounded-2xl shadow-lg shadow-blue-200 font-bold text-sm cursor-pointer hover:bg-blue-700 transition-all">
          Xuất báo cáo .PDF
        </div>
      </div>

      {/* 2. CÁC THẺ THỐNG KÊ (TOP CARDS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<DollarSign className="text-blue-600" />} 
          label="Tổng Doanh Thu" 
          value={`${stats.doanh_thu.toLocaleString()}đ`} 
          trend="+12.5%" 
          isUp={true} 
        />
        <StatCard 
          icon={<ShoppingBag className="text-orange-500" />} 
          label="Tổng Sản Phẩm" 
          value={stats.tong_may} 
          trend="+8.2%" 
          isUp={true} 
        />
        <StatCard 
          icon={<Users className="text-emerald-500" />} 
          label="Khách Hàng Mới" 
          value="842" 
          trend="+15.7%" 
          isUp={true} 
        />
        <StatCard 
          icon={<Activity className="text-rose-500" />} 
          label="Tỷ Lệ Tăng Trưởng" 
          value="45.2%" 
          trend="-2.4%" 
          isUp={false} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 3. BIỂU ĐỒ DOANH THU (BÊN TRÁI - CHIẾM 2 PHẦN) */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-slate-800">Hiệu suất bán hàng</h3>
            <div className="flex bg-slate-50 p-1 rounded-xl">
              <button className="px-4 py-2 bg-white shadow-sm rounded-lg text-xs font-bold text-blue-600">Doanh thu</button>
              <button className="px-4 py-2 text-xs font-bold text-slate-400">Đơn hàng</button>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataSales}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="100%">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. TOP SẢN PHẨM (BÊN PHẢI - CHIẾM 1 PHẦN) */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-800">Bán chạy nhất</h3>
            <span className="text-blue-600 text-xs font-bold cursor-pointer hover:underline">Xem tất cả</span>
          </div>
          <div className="space-y-6">
            <TopProductItem name="iPhone 15 Pro Max" price="$1,199" sold="248" img="https://fptshop.com.vn/Uploads/images/2015/Tin-Tuc/QuanLT11/iphone-15-pro-max-thiet-ke.jpg" status="HOT" />
            <TopProductItem name="MacBook Air M3" price="$1,299" sold="156" img="https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/macbook-air-m3-select-midnight-202403?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1707941215169" status="STABLE" />
            <TopProductItem name="iPad Pro 12.9" price="$1,099" sold="92" img="https://store.storeimages.cdn-apple.com/8756/as-images.apple.com/is/ipad-pro-model-select-gallery-2-202210?wid=5120&hei=2880&fmt=p-jpg&qlt=95&.v=1664411207213" status="RISING" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Component con cho Thẻ thống kê
function StatCard({ icon, label, value, trend, isUp }: any) {
  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-slate-50 rounded-2xl group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold ${isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {trend}
        </div>
      </div>
      <div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
        <h4 className="text-2xl font-black text-slate-800 tracking-tight">{value}</h4>
      </div>
    </div>
  );
}

// Component con cho Item sản phẩm bán chạy
function TopProductItem({ name, price, sold, img, status }: any) {
  return (
    <div className="flex items-center justify-between group cursor-pointer">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-slate-100">
          <img src={img} alt={name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
        </div>
        <div>
          <h5 className="text-sm font-bold text-slate-800">{name}</h5>
          <p className="text-xs text-slate-400 font-medium">{sold} đã bán tháng này</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-black text-slate-800">{price}</p>
        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
          status === 'HOT' ? 'bg-orange-100 text-orange-600' : 
          status === 'RISING' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
        }`}>{status}</span>
      </div>
    </div>
  );
}