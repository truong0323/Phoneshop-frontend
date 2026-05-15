import { useState, useEffect } from 'react';
import { useAuth } from '../components/Providers';
import { Package, Clock, CheckCircle, ChevronRight } from 'lucide-react';

export default function History() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const token = localStorage.getItem('token');
      
      fetch(`${apiBase}/orders/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Package size={64} className="text-foreground/20" />
        <h2 className="text-2xl font-bold uppercase">Vui lòng đăng nhập để xem lịch sử</h2>
      </div>
    );
  }

  if (loading) return <div className="p-20 text-center font-bold">Đang tải lịch sử...</div>;

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Package size={64} className="text-foreground/20" />
        <h2 className="text-2xl font-bold uppercase">Bạn chưa có đơn hàng nào</h2>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 py-12">
      <h1 className="text-4xl font-black uppercase mb-10 tracking-tight">Lịch sử mua hàng</h1>
      
      <div className="flex flex-col gap-6">
        {orders.map(order => (
          <div key={order.id} className="bg-foreground/5 rounded-[2rem] p-8 border border-foreground/10 hover:border-primary/30 transition-all">
            <div className="flex justify-between items-start mb-6 pb-6 border-b border-foreground/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                  <Package size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground/50 uppercase tracking-widest">Mã đơn hàng</p>
                  <h3 className="font-black text-lg">#ORDER-{order.id}</h3>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground/50 uppercase tracking-widest">Ngày đặt</p>
                <p className="font-bold">{new Date(order.created_at).toLocaleDateString('vi-VN')}</p>
              </div>
            </div>

            <div className="flex flex-col gap-4 mb-6">
              {order.OrderDetails?.map(detail => (
                <div key={detail.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <img 
                        src={detail.Product?.image?.startsWith('http') ? detail.Product.image : `${(import.meta.env.VITE_API_URL || 'http://localhost:5001').replace('/api', '')}${detail.Product?.image}`} 
                        className="w-12 h-12 object-cover rounded-lg" 
                    />
                    <div>
                      <p className="font-bold">{detail.Product?.name}</p>
                      <p className="text-xs text-foreground/60">Số lượng: {detail.quantity}</p>
                    </div>
                  </div>
                  <p className="font-bold">{new Intl.NumberFormat('vi-VN').format(detail.price)}đ</p>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-foreground/10">
              <div className="flex items-center gap-2 text-green-500 font-bold">
                <CheckCircle size={20} />
                <span>Đã hoàn thành</span>
              </div>
              <div className="text-right">
                <span className="text-foreground/50 font-bold mr-4 uppercase text-sm">Tổng cộng:</span>
                <span className="text-2xl font-black text-primary">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
