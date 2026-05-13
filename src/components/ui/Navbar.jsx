import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, LogOut, History, ShieldAlert } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth, useCart } from "../Providers";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  
  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    fetch(`${apiBase}/products/categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error('Lỗi khi lấy danh mục', err));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-blue-600 tracking-tight shrink-0">
          PHONEZ
        </Link>

        {/* Links */}
        <div className="hidden lg:flex items-center gap-6 font-medium text-sm text-slate-600">
          <Link to="/products" className="hover:text-blue-600">Sản phẩm</Link>
          {Array.isArray(categories) && categories.slice(0, 4).map(cat => (
            <Link key={cat.id} to={`/products?category=${cat.id}`} className="hover:text-blue-600">
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Beautiful Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-lg hidden md:flex items-center relative group">
          <input 
            type="text" 
            placeholder="Tìm kiếm siêu phẩm smartphone..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-5 pl-11 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white focus:border-blue-600 transition-all duration-300 placeholder:text-slate-400"
          />
          <Search size={18} className="absolute left-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
          <button type="submit" className="absolute right-3 text-[10px] font-bold text-slate-400 bg-slate-200 px-2 py-1 rounded-md opacity-0 group-focus-within:opacity-100 transition-opacity">
            ENTER
          </button>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-5 shrink-0">
          <Link to="/cart" className="relative text-slate-600 hover:text-blue-600">
            <ShoppingCart size={24} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="group relative cursor-pointer flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600">
                <User size={16} />
              </div>
              <span className="text-sm font-medium text-slate-700 hidden sm:inline-block">{user.name}</span>
              
              <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 shadow-lg rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col py-2 z-50">
                {(Number(user.role) === 1 || user.role === 'admin') && (
                  <Link to="/admin" className="px-4 py-2 text-sm hover:bg-slate-50 flex items-center gap-2">
                    <ShieldAlert size={16} /> Admin
                  </Link>
                )}
                <Link to="/history" className="px-4 py-2 text-sm hover:bg-slate-50 flex items-center gap-2">
                  <History size={16} /> Đơn hàng
                </Link>
                <button onClick={logout} className="px-4 py-2 text-sm text-left hover:bg-slate-50 text-red-600 flex items-center gap-2 w-full">
                  <LogOut size={16} /> Thoát
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="text-sm font-semibold bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
