import { useState, useEffect } from 'react';
import { 
  Package, ShoppingCart, DollarSign, Users, Plus, Trash2, Edit, X, Layers, Tag, History, TrendingUp, BarChart as BarChartIcon
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('daily');

  const [showProductForm, setShowProductForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showCampaignForm, setShowCampaignForm] = useState(false);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [newProduct, setNewProduct] = useState({ name: '', price: '', oldprice: '', description: '', category_id: '', quantity: 100 });
  const [newCategory, setNewCategory] = useState({ name: '' });
  const [newCampaign, setNewCampaign] = useState({ name: '', description: '', discountPercentage: 10, startDate: '', endDate: '', productIds: [] });
  
  const [productImage, setProductImage] = useState(null);
  const [categoryImage, setCategoryImage] = useState(null);

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const statsRes = await fetch(`${apiBase}/admin/stats`, { headers });
      const statsData = await statsRes.json();
      setStats(statsData && !statsData.message ? statsData : null);
      
      const pRes = await fetch(`${apiBase}/products?limit=100`, { headers });
      const pData = await pRes.json();
      setProducts(pData.data || []);
      
      const catRes = await fetch(`${apiBase}/products/categories`, { headers });
      const catData = await catRes.json();
      setCategories(Array.isArray(catData) ? catData : []);
      
      const campRes = await fetch(`${apiBase}/admin/campaigns`, { headers });
      const campData = await campRes.json();
      setCampaigns(Array.isArray(campData) ? campData : []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    
    // Only append relevant fields, filtering out calculated or internal fields
    const relevantFields = ['name', 'price', 'oldprice', 'description', 'quantity', 'category_id'];
    relevantFields.forEach(key => {
      if (newProduct[key] !== undefined && newProduct[key] !== null) {
        formData.append(key, newProduct[key]);
      }
    });

    if (productImage) {
      formData.append('image', productImage);
    }

    const method = editingProduct ? 'PUT' : 'POST';
    const url = editingProduct ? `${apiBase}/admin/products/${editingProduct.id}` : `${apiBase}/admin/products`;
    
    try {
      const res = await fetch(url, { 
        method, 
        headers: { 'Authorization': `Bearer ${token}` }, 
        body: formData 
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Lỗi khi lưu sản phẩm');
      }

      setShowProductForm(false);
      setEditingProduct(null);
      setProductImage(null);
      setNewProduct({ name: '', price: '', oldprice: '', description: '', category_id: '', quantity: 100 });
      fetchData();
      alert(editingProduct ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', newCategory.name);
    if (categoryImage) formData.append('image', categoryImage);
    
    try {
      const res = await fetch(`${apiBase}/admin/categories`, { 
        method: 'POST', 
        headers: { 'Authorization': `Bearer ${token}` }, 
        body: formData 
      });

      if (!res.ok) throw new Error('Lỗi khi thêm danh mục');

      setShowCategoryForm(false);
      setCategoryImage(null);
      setNewCategory({ name: '' });
      fetchData();
      alert('Thêm danh mục thành công!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${apiBase}/admin/campaigns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newCampaign)
      });

      if (!res.ok) throw new Error('Lỗi khi tạo chiến dịch');

      setShowCampaignForm(false);
      setNewCampaign({ name: '', description: '', discountPercentage: 10, startDate: '', endDate: '', productIds: [] });
      fetchData();
      alert('Kích hoạt chiến dịch thành công!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Xóa sản phẩm này?')) return;
    try {
      const res = await fetch(`${apiBase}/admin/products/${id}`, { 
        method: 'DELETE', 
        headers: { 'Authorization': `Bearer ${token}` } 
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Không thể xóa sản phẩm. Có thể sản phẩm này đang nằm trong đơn hàng.');
      }

      fetchData();
      alert('Xóa thành công!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteCampaign = async (id) => {
    if (!window.confirm('Xóa chiến dịch này?')) return;
    await fetch(`${apiBase}/admin/campaigns/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
    fetchData();
  };

  if (loading) return <div className="p-20 text-center font-bold text-slate-400">Đang chuẩn bị hệ thống...</div>;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-6 text-xl font-bold border-b border-slate-800">Admin Control</div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <button onClick={() => setActiveTab('overview')} className={`p-3 rounded-lg text-left ${activeTab === 'overview' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>Tổng quan</button>
          <button onClick={() => setActiveTab('products')} className={`p-3 rounded-lg text-left ${activeTab === 'products' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>Sản phẩm</button>
          <button onClick={() => setActiveTab('categories')} className={`p-3 rounded-lg text-left ${activeTab === 'categories' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>Danh mục</button>
          <button onClick={() => setActiveTab('campaigns')} className={`p-3 rounded-lg text-left ${activeTab === 'campaigns' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>Chiến dịch</button>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-3xl font-black mb-8 uppercase tracking-tight">{activeTab === 'overview' ? 'Báo cáo thống kê' : activeTab}</h1>

        {activeTab === 'overview' && stats && (
          <div className="flex flex-col gap-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-4 bg-blue-50 text-blue-600 rounded-lg"><DollarSign /></div>
                <div><p className="text-xs font-bold text-slate-400 uppercase">Doanh thu</p><p className="text-2xl font-black">{new Intl.NumberFormat('vi-VN').format(stats.totalRevenue)}đ</p></div>
              </div>
              <div 
                onClick={() => setShowOrdersModal(true)}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 cursor-pointer hover:border-blue-400 transition-all"
              >
                <div className="p-4 bg-green-50 text-green-600 rounded-lg"><ShoppingCart /></div>
                <div><p className="text-xs font-bold text-slate-400 uppercase">Đơn hàng</p><p className="text-2xl font-black">{stats.totalOrders}</p></div>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-4 bg-purple-50 text-purple-600 rounded-lg"><Package /></div>
                <div><p className="text-xs font-bold text-slate-400 uppercase">Đã bán</p><p className="text-2xl font-black">{stats.totalSold}</p></div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold flex items-center gap-2"><TrendingUp size={20} className="text-blue-600" /> Xu hướng doanh thu</h3>
                    <div className="flex bg-slate-100 p-1 rounded-md text-[10px] font-bold">
                        <button onClick={() => setChartType('daily')} className={`px-3 py-1 rounded ${chartType === 'daily' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>NGÀY</button>
                        <button onClick={() => setChartType('monthly')} className={`px-3 py-1 rounded ${chartType === 'monthly' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>THÁNG</button>
                    </div>
                </div>
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'daily' ? (
                            <LineChart data={stats.dailyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                                <YAxis hide />
                                <Tooltip formatter={(v) => [new Intl.NumberFormat('vi-VN').format(v) + 'đ', 'Doanh thu']} />
                                <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} dot={false} />
                            </LineChart>
                        ) : (
                            <BarChart data={stats.monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                                <YAxis hide />
                                <Tooltip formatter={(v) => [new Intl.NumberFormat('vi-VN').format(v) + 'đ', 'Doanh thu']} />
                                <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Inventory Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-slate-50 flex items-center gap-2">
                    <BarChartIcon size={18} className="text-blue-600" />
                    <h3 className="font-bold">Theo dõi biến động kho hàng</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-100 text-slate-500 uppercase text-[10px] font-black">
                            <tr>
                                <th className="p-4">Sản phẩm</th>
                                <th className="p-4 text-center">Tổng nhập</th>
                                <th className="p-4 text-center text-blue-600">Đã bán</th>
                                <th className="p-4 text-center text-green-600">Còn lại</th>
                                <th className="p-4 text-right">Giá mặc định</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(p => (
                                <tr key={p.id} className="border-b hover:bg-slate-50">
                                    <td className="p-4 font-bold">{p.name}</td>
                                    <td className="p-4 text-center font-medium text-slate-400">{p.quantity + p.buyturn}</td>
                                    <td className="p-4 text-center font-bold text-blue-600">{p.buyturn}</td>
                                    <td className="p-4 text-center font-bold text-green-600">{p.quantity}</td>
                                    <td className="p-4 text-right">
                                        <div className="flex flex-col items-end">
                                            <span className="font-black text-blue-600">
                                                {new Intl.NumberFormat('vi-VN').format(p.discountedPrice || p.price)}đ
                                            </span>
                                            {(p.discountPercentage > 0) && (
                                                <span className="text-[10px] text-slate-400 line-through">
                                                    {new Intl.NumberFormat('vi-VN').format(p.price)}đ
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h2 className="font-bold">Quản lý kho máy</h2>
              <button onClick={() => { setEditingProduct(null); setShowProductForm(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold">Thêm máy</button>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-500 uppercase text-[10px]"><tr><th className="p-4">Tên</th><th className="p-4">Giá</th><th className="p-4">Kho</th><th className="p-4">Thao tác</th></tr></thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className="border-b hover:bg-slate-50">
                    <td className="p-4 font-bold">{p.name}</td>
                    <td className="p-4">
                        <div className="flex flex-col">
                            <span className="text-blue-600 font-bold">
                                {new Intl.NumberFormat('vi-VN').format(p.discountedPrice || p.price)}đ
                            </span>
                            {(p.discountPercentage > 0) && (
                                <span className="text-[10px] text-slate-400 line-through">
                                    {new Intl.NumberFormat('vi-VN').format(p.price)}đ
                                </span>
                            )}
                        </div>
                    </td>
                    <td className="p-4">{p.quantity}</td>
                    <td className="p-4 flex gap-2"><button onClick={() => { setEditingProduct(p); setNewProduct(p); setShowProductForm(true); }} className="p-2 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg"><Edit size={16} /></button><button onClick={() => handleDeleteProduct(p.id)} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg"><Trash2 size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {activeTab === 'categories' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h2 className="font-bold">Quản lý thương hiệu</h2>
              <button onClick={() => setShowCategoryForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold">Thêm mới</button>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-500 uppercase text-[10px]"><tr><th className="p-4">Tên</th><th className="p-4">Logo</th><th className="p-4">Thao tác</th></tr></thead>
              <tbody>
                {categories.map(c => (
                  <tr key={c.id} className="border-b hover:bg-slate-50">
                    <td className="p-4 font-bold">{c.name}</td>
                    <td className="p-4"><img src={c.image?.startsWith('http') ? c.image : `${apiBase.replace('/api', '')}${c.image}`} className="w-10 h-10 object-contain border rounded" alt={c.name} /></td>
                    <td className="p-4"><button onClick={() => { if(window.confirm('Xóa?')) fetch(`${apiBase}/admin/categories/${c.id}`, {method:'DELETE', headers:{'Authorization':`Bearer ${token}`}}).then(fetchData)}} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'campaigns' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h2 className="font-bold">Chiến dịch khuyến mãi</h2>
              <button onClick={() => setShowCampaignForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold">Tạo chiến dịch</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {campaigns.map(camp => (
                    <div key={camp.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative">
                        <div className="absolute top-0 right-0 bg-red-600 text-white px-4 py-1 text-xs font-bold rounded-bl-lg">-{camp.discountPercentage}%</div>
                        <h4 className="font-bold text-lg mb-2">{camp.name}</h4>
                        <p className="text-sm text-slate-500 mb-4">{camp.description}</p>
                        <div className="text-xs text-slate-400 mb-4">Ngày: {new Date(camp.startDate).toLocaleDateString()} - {new Date(camp.endDate).toLocaleDateString()}</div>
                        
                        {/* Discounted Products Info */}
                        <div className="mb-4">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><Package size={12}/> Sản phẩm áp dụng:</p>
                            <div className="flex flex-wrap gap-1">
                                {camp.Products && camp.Products.length > 0 ? (
                                    camp.Products.map(p => (
                                        <span key={p.id} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[9px] font-medium border border-slate-200">
                                            {p.name}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-[9px] text-slate-400 italic">Áp dụng cho toàn bộ (hoặc chưa chọn)</span>
                                )}
                            </div>
                        </div>
                        <button onClick={() => handleDeleteCampaign(camp.id)} className="text-red-600 text-xs font-bold flex items-center gap-1 hover:underline"><Trash2 size={14}/> Xóa chiến dịch</button>
                    </div>
                ))}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-xl p-8 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold">{editingProduct ? 'Sửa sản phẩm' : 'Thêm mới'}</h2><button onClick={() => setShowProductForm(false)}><X /></button></div>
            <form onSubmit={handleCreateProduct} className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="block text-xs font-bold mb-1">Tên sản phẩm</label><input type="text" required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-xs font-bold mb-1">Giá bán</label><input type="number" required value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-xs font-bold mb-1">Kho hàng</label><input type="number" required value={newProduct.quantity} onChange={e => setNewProduct({...newProduct, quantity: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <div className="col-span-2"><label className="block text-xs font-bold mb-1">Danh mục</label><select required value={newProduct.category_id} onChange={e => setNewProduct({...newProduct, category_id: e.target.value})} className="w-full border rounded-lg p-2"><option value="">Chọn</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="block text-xs font-bold mb-1">Giá cũ (nếu có)</label><input type="number" value={newProduct.oldprice} onChange={e => setNewProduct({...newProduct, oldprice: e.target.value})} className="w-full border rounded-lg p-2" placeholder="VD: 15000000" /></div>
              <div className="col-span-2"><label className="block text-xs font-bold mb-1">Mô tả chi tiết</label><textarea value={newProduct.description || ''} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="w-full border rounded-lg p-2 h-24" placeholder="Nhập mô tả sản phẩm..." /></div>
              <div className="col-span-2"><label className="block text-xs font-bold mb-1">Tải ảnh máy</label><input type="file" onChange={e => setProductImage(e.target.files[0])} className="w-full border rounded-lg p-2" /></div>
              <button type="submit" className="col-span-2 bg-blue-600 text-white p-3 rounded-xl font-bold mt-4">Lưu</button>
            </form>
          </div>
        </div>
      )}

      {showCategoryForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold">Thương hiệu mới</h2><button onClick={() => setShowCategoryForm(false)}><X /></button></div>
            <form onSubmit={handleCreateCategory} className="flex flex-col gap-4">
              <div><label className="block text-xs font-bold mb-1">Tên thương hiệu</label><input type="text" required value={newCategory.name} onChange={e => setNewCategory({...newCategory, name: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-xs font-bold mb-1">Logo</label><input type="file" onChange={e => setCategoryImage(e.target.files[0])} className="w-full border rounded-lg p-2" /></div>
              <button type="submit" className="bg-blue-600 text-white p-3 rounded-xl font-bold mt-4">Thêm</button>
            </form>
          </div>
        </div>
      )}

      {showCampaignForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-xl p-8 w-full max-w-2xl shadow-2xl">
            <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold">Tạo khuyến mãi</h2><button onClick={() => setShowCampaignForm(false)}><X /></button></div>
            <form onSubmit={handleCreateCampaign} className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="block text-xs font-bold mb-1">Tên chiến dịch</label><input type="text" required value={newCampaign.name} onChange={e => setNewCampaign({...newCampaign, name: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-xs font-bold mb-1">% Giảm</label><input type="number" required value={newCampaign.discountPercentage} onChange={e => setNewCampaign({...newCampaign, discountPercentage: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <div className="col-span-2">
                <label className="block text-xs font-bold mb-1">Sản phẩm áp dụng</label>
                <select 
                  value="" 
                  onChange={e => {
                    const id = parseInt(e.target.value);
                    if (id && !newCampaign.productIds.includes(id)) {
                      setNewCampaign({...newCampaign, productIds: [...newCampaign.productIds, id]});
                    }
                  }}
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                >
                  <option value="">Chọn sản phẩm để thêm vào chiến dịch...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                
                {/* Selected Products Tags */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {newCampaign.productIds.map(id => {
                    const product = products.find(p => p.id === id);
                    return (
                      <div key={id} className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 border border-blue-100">
                        {product?.name}
                        <button 
                          type="button" 
                          onClick={() => setNewCampaign({...newCampaign, productIds: newCampaign.productIds.filter(pid => pid !== id)})}
                          className="hover:text-red-600 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                  {newCampaign.productIds.length === 0 && (
                    <p className="text-[10px] text-slate-400 italic">Chưa có sản phẩm nào được chọn</p>
                  )}
                </div>
              </div>
              <div><label className="block text-xs font-bold mb-1">Bắt đầu</label><input type="date" required value={newCampaign.startDate} onChange={e => setNewCampaign({...newCampaign, startDate: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-xs font-bold mb-1">Kết thúc</label><input type="date" required value={newCampaign.endDate} onChange={e => setNewCampaign({...newCampaign, endDate: e.target.value})} className="w-full border rounded-lg p-2" /></div>
              <button type="submit" className="col-span-2 bg-blue-600 text-white p-3 rounded-xl font-bold mt-4">Kích hoạt</button>
            </form>
          </div>
        </div>
      )}

      {/* Orders History Modal */}
      {showOrdersModal && stats && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[200]">
          <div className="bg-white rounded-2xl p-8 w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-black uppercase tracking-tight">Lịch sử đơn hàng</h2><button onClick={() => setShowOrdersModal(false)}><X /></button></div>
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b sticky top-0 font-bold text-slate-400 uppercase text-[10px]">
                  <tr><th className="p-4">Mã đơn</th><th className="p-4">Khách hàng</th><th className="p-4">Ngày mua</th><th className="p-4 text-right">Tổng tiền</th></tr>
                </thead>
                <tbody>
                  {stats.orderHistory?.map(order => (
                    <tr key={order.id} className="border-b hover:bg-slate-50">
                      <td className="p-4 font-bold text-blue-600">#{order.id}</td>
                      <td className="p-4 font-medium">{order.User?.name || 'Khách vãng lai'}</td>
                      <td className="p-4 text-slate-500">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td className="p-4 text-right font-black">{new Intl.NumberFormat('vi-VN').format(order.total)}đ</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button onClick={() => setShowOrdersModal(false)} className="mt-6 bg-slate-900 text-white py-3 rounded-xl font-bold uppercase tracking-widest">Đóng cửa sổ</button>
          </div>
        </div>
      )}
    </div>
  );
}
