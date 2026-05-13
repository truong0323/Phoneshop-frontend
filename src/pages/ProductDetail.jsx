import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../components/Providers';
import { ShoppingCart, Check, Minus, Plus } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    fetch(`${apiBase}/products/${id}`)
      .then(res => {
        if (!res.ok) {
           throw new Error('Không tìm thấy sản phẩm');
        }
        return res.json();
      })
      .then(data => {
        if (data.message) {
            setError(data.message);
        } else {
            setProduct(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Không thể tải thông tin sản phẩm.');
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="p-20 text-center text-lg">Đang tải sản phẩm...</div>;
  if (error || !product) return <div className="p-20 text-center text-red-500 text-lg">{error || 'Không tìm thấy sản phẩm'}</div>;

  const handleAddToCart = async () => {
    const finalPrice = product.discountedPrice || product.price;
    const success = await addToCart({ ...product, price: finalPrice }, quantity);
    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  const handleQuantityChange = (type) => {
    if (type === 'dec' && quantity > 1) setQuantity(prev => prev - 1);
    if (type === 'inc' && quantity < (product.quantity || 10)) setQuantity(prev => prev + 1);
  };

  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace('/api', '');
  const formatImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${apiBase}${url}`;
  };
  const imageUrl = formatImageUrl(product.image);

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <div className="aspect-square bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex items-center justify-center p-8">
          <img src={imageUrl} alt={product.name} className="w-full h-full object-contain hover:scale-105 transition-transform duration-300" />
        </div>
        
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">{product.Category?.name || 'Sản phẩm'}</span>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800">{product.name}</h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-blue-600">
              {new Intl.NumberFormat('vi-VN').format(product.discountedPrice || product.price)}đ
            </span>
            {product.discountPercentage > 0 && (
              <span className="text-xl text-slate-400 line-through">
                {new Intl.NumberFormat('vi-VN').format(product.price)}đ
              </span>
            )}
            {product.discountPercentage > 0 && (
              <span className="bg-red-100 text-red-600 px-2 py-1 rounded-md text-sm font-bold">
                -{product.discountPercentage}%
              </span>
            )}
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-2">Thông tin sản phẩm:</h3>
            <p className="text-slate-600 text-sm whitespace-pre-line">{product.specification || 'Đang cập nhật thông tin'}</p>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-slate-800">Mô tả:</h3>
            <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">{product.description || 'Chưa có mô tả cho sản phẩm này.'}</p>
          </div>

          <div className="mt-auto pt-6 flex flex-col sm:flex-row gap-4 border-t border-slate-100">
            <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden h-14 bg-white">
              <button 
                onClick={() => handleQuantityChange('dec')}
                className="w-14 h-full flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                disabled={quantity <= 1}
              >
                <Minus size={20} />
              </button>
              <span className="w-14 text-center font-semibold text-slate-800">{quantity}</span>
              <button 
                onClick={() => handleQuantityChange('inc')}
                className="w-14 h-full flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                disabled={quantity >= (product.quantity || 10)}
              >
                <Plus size={20} />
              </button>
            </div>

            <button 
              onClick={handleAddToCart}
              disabled={product.quantity <= 0}
              className={`flex-1 h-14 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                product.quantity <= 0 ? 'bg-slate-300 text-slate-500 cursor-not-allowed' :
                added ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-[1.02]'
              }`}
            >
              {added ? <Check size={24} /> : <ShoppingCart size={24} />}
              {product.quantity <= 0 ? 'Hết hàng' : added ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ hàng'}
            </button>
          </div>
          
          <p className="text-sm text-slate-500 mt-2 text-center sm:text-left">
            Tình trạng: {product.quantity > 0 ? <span className="text-green-600 font-semibold">Còn {product.quantity} sản phẩm</span> : <span className="text-red-500 font-semibold">Hết hàng</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
