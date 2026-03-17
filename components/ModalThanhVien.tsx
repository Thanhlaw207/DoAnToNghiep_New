'use client';
import Link from 'next/link';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalThanhVien({ isOpen, onClose }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      {/* Overlay đóng khi click ra ngoài */}
      <div className="absolute inset-0" onClick={onClose}></div>
      
      <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl relative z-10 animate-in zoom-in-95 duration-300 border border-slate-100">
        
        {/* Nút đóng (X) */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-10 flex flex-col items-center text-center">
          {/* Tiêu đề Smember giống CellphoneS */}
          <h2 className="text-4xl font-black text-[#e11d48] mb-2 tracking-tighter uppercase italic">Smember</h2>
          <div className="h-1 w-12 bg-[#e11d48] rounded-full mb-6"></div>
          
          {/* Icon nhân vật hoặc Hình ảnh minh họa */}
          <div className="mb-8 p-4 bg-slate-50 rounded-full">
             <img 
               src="https://cdn2.cellphones.com.vn/x/media/wysiwyg/mems/smember.png" 
               alt="Smember Icon" 
               className="w-20 h-auto animate-bounce"
               style={{ animationDuration: '3s' }}
             />
          </div>

          <p className="text-slate-700 font-extrabold text-lg leading-snug mb-8">
            Vui lòng đăng nhập tài khoản <span className="text-[#e11d48]">Smember</span> để xem ưu đãi và thanh toán dễ dàng hơn.
          </p>

          {/* Nút bấm thiết kế lại cho đẹp */}
          <div className="grid grid-cols-1 gap-3 w-full">
            <Link 
              href="/dang-nhap" 
              className="py-4 px-6 rounded-2xl bg-[#e11d48] text-white font-black text-sm hover:bg-red-700 shadow-lg shadow-red-200 transition-all active:scale-95 text-center uppercase tracking-widest"
            >
              Đăng nhập ngay
            </Link>
            <Link 
              href="/dang-ky" 
              className="py-4 px-6 rounded-2xl border-2 border-slate-100 text-slate-500 font-bold text-sm hover:bg-slate-50 transition-all text-center uppercase tracking-widest"
            >
              Đăng ký thành viên
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}