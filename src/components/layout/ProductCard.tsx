"use client";

import React from "react";
import { ShoppingCart, Heart, ShieldCheck, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProductType {
  id: string;
  title: string;
  description: string;
  price: number;
  category: "LIVE2D_MODEL" | "RIGGING" | "OVERLAY" | "ASSETS" | "COMMISSION" | "OTHER";
  mediaUrl: string;
  seller: {
    displayName: string;
    username: string;
    avatarUrl: string;
  };
  isDigital: boolean;
  stock: number;
}

interface ProductCardProps {
  product: ProductType;
  onAddToCart: (product: ProductType) => void;
  onLikeProduct?: (id: string) => void;
}

const CATEGORY_LABELS = {
  LIVE2D_MODEL: "Mẫu Live2D",
  RIGGING: "Dịch vụ Rigging",
  OVERLAY: "Overlay Stream",
  ASSETS: "Vật phẩm số",
  COMMISSION: "Yêu cầu Commission",
  OTHER: "Tài nguyên khác",
};

export default function ProductCard({ product, onAddToCart, onLikeProduct }: ProductCardProps) {
  return (
    <div className="bg-bg-card/40 border border-border-dark rounded-2xl overflow-hidden block-border shadow-none flex flex-col h-full group">
      {/* Product Image Wrapper */}
      <div className="relative aspect-video overflow-hidden bg-bg-dark border-b border-border-dark shrink-0">
        <img
          src={product.mediaUrl}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Digital Asset / Service tag */}
        <span className="absolute top-2.5 left-2.5 bg-bg-dark/80 backdrop-blur text-[10px] font-bold px-2 py-0.5 rounded-md text-white border border-border-dark flex items-center gap-1">
          <Tag className="w-3.5 h-3.5 text-secondary" />
          {CATEGORY_LABELS[product.category]}
        </span>

        {/* Digital download guarantee */}
        {product.isDigital && (
          <span className="absolute top-2.5 right-2.5 bg-green-500/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-md">
            <ShieldCheck className="w-3 h-3" />
            Tải ngay
          </span>
        )}
      </div>

      {/* Details Box */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          {/* Seller profile snippet */}
          <div className="flex items-center gap-2 mb-1">
            <img
              src={product.seller.avatarUrl}
              alt={product.seller.displayName}
              className="w-5 h-5 rounded-full bg-bg-card border border-border-dark"
            />
            <span className="text-[11px] text-text-muted hover:underline cursor-pointer">
              @{product.seller.username}
            </span>
          </div>

          {/* Title */}
          <h4 className="font-bold text-sm text-white group-hover:text-primary transition-colors leading-snug line-clamp-2">
            {product.title}
          </h4>

          {/* Description */}
          <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing and Action row */}
        <div className="flex justify-between items-center border-t border-border-dark/30 pt-3 mt-1">
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Giá bán:</span>
            <span className="text-base font-bold text-cta">
              {product.price.toLocaleString("vi-VN")} ₫
            </span>
          </div>

          <button
            onClick={() => onAddToCart(product)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-heading uppercase block-btn-primary cursor-pointer shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Mua</span>
          </button>
        </div>
      </div>
    </div>
  );
}
