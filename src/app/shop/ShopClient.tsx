'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Search, 
  Globe, 
  ShoppingBag, 
  X, 
  ArrowUpDown, 
  LayoutGrid, 
  List, 
  Star, 
  Sparkles, 
  Zap, 
  Check 
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORIES, COUNTRIES } from '@/data/products';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

function ShopHeader() {
  return (
    <div className="text-center max-w-3xl mx-auto mb-10">
      <div className="inline-flex items-center gap-2 badge-calon text-xs mb-3">
        <ShoppingBag className="w-3.5 h-3.5 text-[#D97706]" />
        <span>Store Catalog</span>
      </div>
      <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-tight mb-3">
        Advertising <span className="text-gradient">Assets & Accounts</span>
      </h1>
      <p className="text-[#475569] text-sm sm:text-base font-normal">
        Verified Business Managers, high-limit BM2500, reinstated profiles, and TikTok ad accounts ready for instant deployment.
      </p>
    </div>
  );
}

function ShopContent({ productsList }: { productsList: Product[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const { addToCart, buyNow } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high'>('default');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const isSpecial = (p: Product) => Boolean(p.isSpecial || p.category === 'special-item');
  const isFeatured = (p: Product) => Boolean(p.isFeatured || p.isPopular);

  const dynamicCategories = useMemo(() => {
    return CATEGORIES.map(cat => {
      if (cat.id === 'all') {
        return { ...cat, count: productsList.length };
      }
      if (cat.id === 'special-item') {
        return {
          ...cat,
          count: productsList.filter(isSpecial).length,
        };
      }
      return {
        ...cat,
        count: productsList.filter(p => p.category === cat.id).length,
      };
    });
  }, [productsList]);

  const filteredProducts = useMemo(() => {
    return productsList.filter(p => {
      // Category match
      if (selectedCategory === 'special-item') {
        if (!isSpecial(p)) return false;
      } else if (selectedCategory !== 'all' && p.category !== selectedCategory) {
        return false;
      }

      // Country match
      if (selectedCountry !== 'all' && p.country !== selectedCountry) {
        return false;
      }

      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = p.title.toLowerCase().includes(q);
        const inCountry = p.country?.toLowerCase().includes(q) || false;
        const inLines = p.lines?.toLowerCase().includes(q) || false;
        const inLimit = p.limit?.toLowerCase().includes(q) || false;
        if (!inTitle && !inCountry && !inLines && !inLimit) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      // Featured products appear first by default
      if (sortBy === 'default') {
        const aFeat = isFeatured(a) ? 1 : 0;
        const bFeat = isFeatured(b) ? 1 : 0;
        if (bFeat !== aFeat) return bFeat - aFeat;
      }
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return 0;
    });
  }, [productsList, selectedCategory, selectedCountry, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedCountry('all');
    setSearchQuery('');
    setSortBy('default');
  };

  return (
    <main className="flex-1 py-10 md:py-14 px-4 sm:px-6 lg:px-8 bg-cosmic relative text-[#0F172A]">
      <div className="mx-auto max-w-7xl">
        <ShopHeader />

        {/* Filter Controls Bar */}
        <div className="card-glass rounded-2xl p-4 sm:p-5 mb-8 border border-[#CBD5E1] space-y-4 bg-white shadow-xs">
          
          {/* Top row: Search, Country, Sort, and View Mode */}
          <div className="flex flex-col md:flex-row items-center gap-3">
            {/* Search input */}
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D97706]" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by country, limit, BM3, 3-line reinstated..."
                className="w-full bg-[#EDF0F2] border border-[#CBD5E1] rounded-xl pl-11 pr-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FBAD18] focus:ring-1 focus:ring-[#FBAD18]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Country Selector */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-44">
                <select
                  value={selectedCountry}
                  onChange={e => setSelectedCountry(e.target.value)}
                  className="w-full bg-[#EDF0F2] border border-[#CBD5E1] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#0F172A] font-semibold focus:outline-none focus:border-[#FBAD18] appearance-none cursor-pointer"
                >
                  <option value="all">All Countries</option>
                  {COUNTRIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <Globe className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D97706] pointer-events-none" />
              </div>

              {/* Price Sort */}
              <div className="relative w-full md:w-44">
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as any)}
                  className="w-full bg-[#EDF0F2] border border-[#CBD5E1] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#0F172A] font-semibold focus:outline-none focus:border-[#FBAD18] appearance-none cursor-pointer"
                >
                  <option value="default">Default (Featured 1st)</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D97706] pointer-events-none" />
              </div>

              {/* View Switcher: Grid vs Table */}
              <div className="hidden sm:flex items-center border border-[#CBD5E1] rounded-xl p-1 bg-[#EDF0F2] shrink-0">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'grid' ? 'bg-white text-[#FBAD18] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'table' ? 'bg-white text-[#FBAD18] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                  title="List / Table View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Tabs Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
            {dynamicCategories.map(cat => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                    active
                      ? 'bg-[#FBAD18] text-[#2D3748] shadow-xs'
                      : 'bg-[#EDF0F2] text-[#475569] border border-[#CBD5E1] hover:border-[#FBAD18] hover:text-[#2D3748]'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.2 text-[10px] ${
                      active
                        ? 'bg-[#2D3748]/10 text-[#2D3748] font-bold'
                        : 'bg-white text-[#64748B]'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6 text-xs text-[#64748B]">
          <span>
            Showing <strong className="text-[#0F172A] font-bold">{filteredProducts.length}</strong> available assets
          </span>
          {(searchQuery || selectedCountry !== 'all' || selectedCategory !== 'all') && (
            <button
              onClick={resetFilters}
              className="text-[#D97706] hover:underline flex items-center gap-1 font-bold cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Product Display: Grid or Table */}
        {filteredProducts.length === 0 ? (
          <div className="card-glass rounded-2xl p-12 text-center max-w-md mx-auto my-12 bg-white border border-[#CBD5E1] shadow-xs">
            <ShoppingBag className="w-12 h-12 text-[#FBAD18] mx-auto mb-3" />
            <h3 className="font-heading text-lg font-bold text-[#0F172A] mb-2">No matching products found</h3>
            <p className="text-xs text-[#64748B] mb-6">
              Try adjusting your search criteria, country filter, or category selection.
            </p>
            <button onClick={resetFilters} className="btn-action btn-primary text-xs py-2 px-6 rounded-xl font-bold cursor-pointer">
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          /* Table / List View (BuyBM Style) */
          <div className="bg-white rounded-2xl border border-[#CBD5E1] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] text-[#64748B] uppercase font-bold tracking-wider border-b border-[#CBD5E1]">
                    <th className="p-3.5 pl-5">Asset Details</th>
                    <th className="p-3.5">Category & Limit</th>
                    <th className="p-3.5">Delivery Format</th>
                    <th className="p-3.5">Stock</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5 text-right pr-5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredProducts.map(p => {
                    const isFeat = isFeatured(p);
                    const isSpec = isSpecial(p);

                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                        <td className="p-3.5 pl-5 max-w-sm">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            {isFeat && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase text-[#92400E] bg-[#FEF3C7] border border-[#FCD34D] px-1.5 py-0.2 rounded">
                                <Star className="w-2.5 h-2.5 fill-[#F59E0B] text-[#F59E0B]" />
                                Featured
                              </span>
                            )}
                            {isSpec && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded">
                                <Sparkles className="w-2.5 h-2.5 text-rose-500 fill-rose-500" />
                                Special
                              </span>
                            )}
                            {p.country && (
                              <span className="text-[10px] bg-[#EDF0F2] text-[#475569] font-semibold px-1.5 py-0.2 rounded">
                                {p.country}
                              </span>
                            )}
                            {p.lines && p.lines !== 'n/a' && (
                              <span className="text-[10px] bg-[#FFFBEB] text-[#B45309] font-bold px-1.5 py-0.2 rounded">
                                {p.lines}
                              </span>
                            )}
                          </div>
                          <Link href={`/product/${p.slug}`} className="font-bold text-sm text-[#0F172A] hover:text-[#D97706] line-clamp-1">
                            {p.title}
                          </Link>
                        </td>

                        <td className="p-3.5">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1] uppercase mb-1">
                            {p.category}
                          </span>
                          <div className="font-bold text-[#0F172A] text-xs">
                            {p.limit || 'No Cap'}
                          </div>
                        </td>

                        <td className="p-3.5">
                          <div className="font-mono text-[10px] text-[#64748B] max-w-[150px] truncate" title={p.format}>
                            {p.format}
                          </div>
                        </td>

                        <td className="p-3.5">
                          <span className={`inline-flex items-center gap-1 font-bold ${
                            p.stock > 5 ? 'text-[#10B981]' : p.stock > 0 ? 'text-amber-600' : 'text-red-500'
                          }`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {p.stock} units
                          </span>
                        </td>

                        <td className="p-3.5">
                          <div className="font-heading font-black text-sm text-[#0F172A]">
                            ${p.price} USD
                          </div>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <div className="text-[10px] text-[#94A3B8] line-through">
                              ${p.originalPrice}
                            </div>
                          )}
                        </td>

                        <td className="p-3.5 text-right pr-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => addToCart(p, 1, true)}
                              className="p-2 rounded-xl bg-[#EDF0F2] text-[#475569] hover:bg-[#FBAD18] hover:text-[#0F172A] transition-colors cursor-pointer"
                              title="Add to Cart"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                buyNow(p, 1);
                                router.push(`/checkout?productId=${p.id}`);
                              }}
                              className="btn-action btn-primary text-xs py-1.5 px-3 rounded-xl font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Zap className="w-3 h-3 fill-current" />
                              <span>Buy Now</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ShopClient({
  products,
  seoContent,
}: {
  products: Product[];
  seoContent?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#EDF0F2] flex flex-col">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 bg-cosmic relative text-[#0F172A]">
            <div className="mx-auto max-w-7xl">
              <ShopHeader />
              <div className="p-12 text-center text-[#D97706] font-bold">Loading catalog...</div>
            </div>
          </main>
        }
      >
        <ShopContent productsList={products} />
      </Suspense>
      {seoContent && (
        <div className="px-4 sm:px-6 lg:px-8 pb-16">
          <div className="mx-auto max-w-7xl">{seoContent}</div>
        </div>
      )}
      <Footer />
    </div>
  );
}
