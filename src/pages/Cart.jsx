import { useCart, useAuth } from '../components/Providers';
import { Trash2, Plus, Minus, ShoppingBag, CreditCard, Wallet, MapPin, Phone, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Cart() {
  const { cartItems, addToCart, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('vnpay'); 
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressData, setAddressData] = useState({ phone: '', address: '', note: '' });
  
  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const startCheckout = () => {
    if (!user) {
      alert('Vui lòng đăng nhập để thanh toán');
      navigate('/login');
      return;
    }
    setShowAddressForm(true);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!addressData.phone || !addressData.address) {
      alert('Vui lòng nhập đầy đủ Số điện thoại và Địa chỉ');
      return;
    }

    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(addressData.phone)) {
      alert('Số điện thoại không hợp lệ (phải là số và có từ 10-11 chữ số)');
      return;
    }

    setLoading(true);
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const token = localStorage.getItem('token');
      
      const payload = {
        amount: total,
        total: total,
        items: cartItems,
        address: addressData.address,
        phone: addressData.phone,
        note: addressData.note
      };

      const res = await fetch(`${apiBase}/payment/create_payment_url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url; 
      } else {
        alert('Không thể tạo liên kết thanh toán VNPay');
      }
    } catch (err) {
      console.error(err);
      alert('Không thể kết nối đến máy chủ');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <ShoppingBag size={64} className="text-slate-200" />
        <h2 className="text-2xl font-bold uppercase">Bạn chưa đăng nhập</h2>
        <p className="text-slate-500">Vui lòng đăng nhập để xem giỏ hàng của bạn.</p>
        <Link to="/login" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold">Đăng nhập ngay</Link>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <ShoppingBag size={64} className="text-slate-200" />
        <h2 className="text-2xl font-bold uppercase">Giỏ hàng trống</h2>
        <Link to="/products" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold">Mua sắm ngay</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Giỏ hàng của bạn</h1>
      
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Cart Items */}
          <div className="flex flex-col gap-4">
            {cartItems.map(item => (
              <div key={item.id} className="flex gap-4 p-4 bg-white border border-slate-200 rounded-xl">
                <img src={item.image?.startsWith('http') ? item.image : `${(import.meta.env.VITE_API_URL || 'http://localhost:5001').replace('/api', '')}${item.image}`} alt={item.name} className="w-20 h-20 object-contain rounded-lg border" />
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800">{item.name}</h3>
                  <p className="text-blue-600 font-bold">{new Intl.NumberFormat('vi-VN').format(item.price)}đ</p>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center border rounded-lg overflow-hidden">
                      <button onClick={() => item.quantity > 1 && addToCart(item, -1)} className="p-1 hover:bg-slate-100"><Minus size={14} /></button>
                      <span className="px-3 text-sm font-bold">{item.quantity}</span>
                      <button onClick={() => addToCart(item, 1)} className="p-1 hover:bg-slate-100"><Plus size={14} /></button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Method - Only VNPay available */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold mb-4">Phương thức thanh toán</h2>
            <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-blue-600 bg-blue-50">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-600 text-white">
                <CreditCard size={20} />
              </div>
              <div>
                <p className="font-bold text-sm">VNPay (Thanh toán trực tuyến)</p>
                <p className="text-xs text-slate-500">Thanh toán an toàn qua cổng VNPay</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Summary */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 h-fit sticky top-24 shadow-sm">
          <h2 className="text-sm font-bold text-slate-400 uppercase mb-6">Tóm tắt đơn hàng</h2>
          <div className="flex justify-between mb-4 border-b border-slate-100 pb-4 text-xl">
            <span className="font-bold">Tổng cộng</span>
            <span className="font-bold text-blue-600">{new Intl.NumberFormat('vi-VN').format(total)}đ</span>
          </div>
          <button 
            onClick={startCheckout}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
          >
            {loading ? 'Đang xử lý...' : 'Tiến hành đặt hàng'}
          </button>
        </div>
      </div>

      {/* Address Form Modal */}
      {showAddressForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl relative">
            <button onClick={() => setShowAddressForm(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X /></button>
            <div className="flex flex-col items-center mb-8">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4"><MapPin size={32} /></div>
                <h2 className="text-2xl font-bold">Thông tin giao hàng</h2>
                <p className="text-slate-500 text-sm">Vui lòng nhập địa chỉ để chúng tôi giao hàng</p>
            </div>
            
            <form onSubmit={handleCheckout} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold mb-1.5 flex items-center gap-2"><Phone size={14}/> Số điện thoại</label>
                <input 
                    type="tel" required 
                    placeholder="VD: 0987654321"
                    value={addressData.phone}
                    onChange={e => setAddressData({...addressData, phone: e.target.value})}
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5 flex items-center gap-2"><MapPin size={14}/> Địa chỉ nhận hàng</label>
                <textarea 
                    required rows="3"
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    value={addressData.address}
                    onChange={e => setAddressData({...addressData, address: e.target.value})}
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">Ghi chú (nếu có)</label>
                <input 
                    type="text"
                    placeholder="VD: Giao giờ hành chính"
                    value={addressData.note}
                    onChange={e => setAddressData({...addressData, note: e.target.value})}
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all"
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all mt-4 shadow-xl shadow-blue-100"
              >
                {loading ? 'Đang khởi tạo đơn hàng...' : 'Xác nhận & Thanh toán'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
