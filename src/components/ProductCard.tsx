'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Zap, Check, Star, Sparkles, ShieldCheck } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const router = useRouter();
  const { addToCart, buyNow } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    buyNow(product, 1);
    router.push(`/checkout?productId=${product.id}`);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1, true);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const isFeatured = Boolean(product.isFeatured || product.isPopular);
  const isSpecial = Boolean(product.isSpecial || product.category === 'special-item');
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div className={`card-glass rounded-2xl p-5 flex flex-col justify-between relative group overflow-hidden border transition-all duration-300 bg-white shadow-sm hover:shadow-md ${
      isFeatured 
        ? 'border-[#FBAD18]/60 hover:border-[#FBAD18] ring-1 ring-[#FBAD18]/20' 
        : isSpecial 
        ? 'border-rose-300 hover:border-rose-400' 
        : 'border-[#E2E8F0] hover:border-[#FBAD18]'
    }`}>
      {/* Top badges bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Featured badge */}
          {isFeatured && (
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#92400E] bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A] border border-[#FCD34D] px-2 py-0.5 rounded-lg shadow-2xs">
              <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
              Featured
            </span>
          )}

          {/* Special Item badge */}
          {isSpecial && (
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-lg shadow-2xs">
              <Sparkles className="w-3 h-3 text-rose-500 fill-rose-500" />
              Special Item
            </span>
          )}

          {/* Country / Geo */}
          {product.country && (
            <span className="badge-calon text-[11px] py-0.5 px-2">
              {product.country}
            </span>
          )}

          {/* 2-line / 3-line */}
          {product.lines && product.lines !== 'n/a' && (
            <span className="text-[11px] font-bold text-[#B45309] bg-[#FFFBEB] border border-[#FBAD18]/40 px-2 py-0.5 rounded-lg">
              {product.lines}
            </span>
          )}

          {/* Daily Spend Limit */}
          {product.limit && (
            <span className="text-[10px] font-extrabold text-[#0F172A] bg-[#EDF0F2] border border-[#CBD5E1] px-2 py-0.5 rounded-lg">
              {product.limit}
            </span>
          )}
        </div>

        {/* Stock status indicator */}
        <div className="flex items-center gap-1 text-[11px] font-semibold shrink-0">
          {product.stock > 0 ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  product.stock <= 5 ? 'bg-amber-500' : 'bg-[#10B981]'
                }`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${
                  product.stock <= 5 ? 'bg-amber-500' : 'bg-[#10B981]'
                }`} />
              </span>
              <span className={product.stock <= 5 ? 'text-amber-600' : 'text-[#10B981]'}>
                {product.stock} in stock
              </span>
            </>
          ) : (
            <span className="text-red-500 font-bold">Out of stock</span>
          )}
        </div>
      </div>

      {/* Title */}
      <div className="mb-3">
        <Link href={`/product/${product.slug}`} className="block group-hover:text-[#D97706] transition-colors">
          <h3 className="font-heading text-sm sm:text-base font-bold text-[#0F172A] leading-snug line-clamp-2">
            {product.title}
          </h3>
        </Link>
      </div>

      {/* Delivery Format Preview */}
      {product.format && (
        <div className="mb-3 px-2 py-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[10px] font-mono text-[#64748B] truncate" title={product.format}>
          <span className="font-bold text-[#475569]">Format:</span> {product.format}
        </div>
      )}

      {/* Feature bullets */}
      <div className="space-y-1.5 mb-5 text-xs text-[#475569]">
        {product.features.slice(0, 3).map((feat, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[#D97706] shrink-0 stroke-[2.5]" />
            <span className="truncate">{feat}</span>
          </div>
        ))}
      </div>

      {/* Footer price & actions */}
      <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3 mt-auto">
        <div className="shrink-0">
          <div className="flex items-center gap-1.5">
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#94A3B8] line-through">
                ${product.originalPrice.toLocaleString()}
              </span>
            )}
            {discount && (
              <span className="text-[10px] font-bold text-[#10B981] bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                -{discount}%
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-heading text-xl font-extrabold text-[#0F172A] group-hover:text-[#D97706] transition-colors">
              ${product.price.toLocaleString()}
            </span>
            <span className="text-[11px] text-[#64748B] whitespace-nowrap">USD</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Add to Cart quick button */}
          <button
            onClick={handleAddToCart}
            className={`flex items-center justify-center h-9 w-9 shrink-0 rounded-xl border transition-all duration-200 cursor-pointer shadow-2xs ${
              justAdded
                ? 'bg-[#10B981] text-white border-[#10B981]'
                : 'bg-[#EDF0F2] border-[#CBD5E1] text-[#2D3748] hover:bg-[#FBAD18] hover:border-[#FBAD18]'
            }`}
            title="Add to cart"
            aria-label="Add to cart"
          >
            {justAdded ? (
              <Check className="w-4 h-4 animate-scale-in stroke-[2.5]" />
            ) : (
              <ShoppingBag className="w-4 h-4" />
            )}
          </button>

          {/* Instant Buy Now Button */}
          <button
            onClick={handleBuyNow}
            className="btn-action btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5 rounded-xl font-bold whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Zap className="w-3.5 h-3.5 shrink-0 fill-current" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
