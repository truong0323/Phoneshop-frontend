import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../Providers';

export default function ProductCard({ product }) {
  const { id, name, price, oldprice, image, discountedPrice, discountPercentage } = product;
  const { addToCart } = useCart();
  
  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace('/api', '');
  
  const formatImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${apiBase}${url}`;
  };

  const currentImage = formatImageUrl(image);
  const displayPrice = discountedPrice || price;
  const hasDiscount = discountPercentage > 0 || (discountedPrice && discountedPrice < price);
  const hasOldPrice = oldprice && oldprice > price;

  return (
    <div className="card group flex flex-col h-full">
      <Link to={`/products/${id}`} className="block relative aspect-square bg-slate-50 overflow-hidden">
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded">
            -{discountPercentage}%
          </span>
        )}
        <img 
          src={currentImage} 
          alt={name} 
          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300 p-4"
        />
      </Link>
      
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 hover:text-blue-600 mb-2">
          <Link to={`/products/${id}`}>{name}</Link>
        </h3>
        
        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-blue-600">
              {new Intl.NumberFormat('vi-VN').format(displayPrice)}đ
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {new Intl.NumberFormat('vi-VN').format(price)}đ
              </span>
            )}
          </div>
          
          <button 
            onClick={async (e) => {
              e.preventDefault();
              await addToCart({...product, price: displayPrice});
            }}
            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
