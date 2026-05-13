'use client';
import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const STORAGE = ['128GB', '256GB', '512GB', '1TB'];
const PRICE_RANGES = [
  { label: 'Dưới 10.000.000đ', min: 0, max: 10000000 },
  { label: '10.000.000đ - 20.000.000đ', min: 10000000, max: 20000000 },
  { label: 'Trên 20.000.000đ', min: 20000000, max: 999999999 },
];

function FilterSection({ title, defaultOpen = true, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-slate-200 py-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between font-bold text-slate-800"
      >
        <span>{title}</span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      <div className={`mt-4 flex flex-col gap-3 overflow-hidden transition-all ${isOpen ? 'opacity-100' : 'hidden opacity-0'}`}>
        {children}
      </div>
    </div>
  );
}

export default function FilterSidebar({ filters, updateFilter }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    fetch(`${apiBase}/products/categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  }, []);
  
  const handleCategoryChange = (catId) => {
    // Current category is stored as array in filters.category
    const current = filters.category || [];
    const val = String(catId);
    const updated = current.includes(val)
      ? current.filter(item => item !== val)
      : [...current, val];
    updateFilter('category', updated);
  };

  const handlePriceRange = (min, max) => {
    updateFilter('minPrice', min);
    updateFilter('maxPrice', max);
  };

  return (
    <aside className="w-full lg:w-64 flex-shrink-0 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h2 className="text-xl font-bold mb-6">Bộ lọc tìm kiếm</h2>
      
      <div className="flex flex-col">
        {/* Categories / Brands */}
        <FilterSection title="Thương hiệu">
          {categories.map(cat => (
            <label key={cat.id} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={filters.category?.includes(String(cat.id)) || false}
                onChange={() => handleCategoryChange(cat.id)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 accent-blue-600"
              />
              <span className="text-sm font-medium text-slate-600 group-hover:text-blue-600 transition-colors">{cat.name}</span>
            </label>
          ))}
        </FilterSection>

        {/* Price */}
        <FilterSection title="Khoảng giá">
          {PRICE_RANGES.map(range => {
            const isActive = filters.minPrice === range.min && filters.maxPrice === range.max;
            return (
              <label key={range.label} className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="radio" 
                  name="price_range"
                  checked={isActive}
                  onChange={() => handlePriceRange(range.min, range.max)}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 accent-blue-600"
                />
                <span className="text-sm font-medium text-slate-600 group-hover:text-blue-600 transition-colors">{range.label}</span>
              </label>
            )
          })}
          {(filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
            <button 
              onClick={() => { updateFilter('minPrice', undefined); updateFilter('maxPrice', undefined); }}
              className="text-xs text-blue-600 text-left hover:underline mt-2 font-bold"
            >
              Đặt lại giá
            </button>
          )}
        </FilterSection>

        {/* Storage */}
        <FilterSection title="Dung lượng">
          <div className="grid grid-cols-2 gap-2">
            {STORAGE.map(size => {
              const isSelected = filters.sizes?.includes(size);
              return (
                <button
                  key={size}
                  onClick={() => {
                    const current = filters.sizes || [];
                    const updated = current.includes(size) ? current.filter(s => s !== size) : [...current, size];
                    updateFilter('sizes', updated);
                  }}
                  className={`py-2 text-[10px] font-bold text-center border rounded-lg transition-all ${
                    isSelected 
                      ? 'border-blue-600 bg-blue-600 text-white' 
                      : 'border-slate-200 text-slate-500 hover:border-blue-300'
                  }`}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </FilterSection>
      </div>
    </aside>
  );
}
