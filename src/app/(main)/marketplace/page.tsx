"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import ProductCard, { ProductType } from "@/components/layout/ProductCard";
import { getProducts, createOrder } from "@/app/actions/marketplace";
import { ShoppingBag, Sparkles, Trash2, Check } from "lucide-react";

export default function MarketplacePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<ProductType[]>([]);
  const [cart, setCart] = useState<ProductType[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState<"idle" | "loading" | "success">("idle");

  useEffect(() => { getProducts().then(setProducts).catch(() => {}); }, []);

  const handleAddToCart = (p: ProductType) => {
    if (cart.some((i) => i.id === p.id)) return alert("Đã có trong giỏ hàng!");
    setCart([...cart, p]);
    setShowCart(true);
  };

  const handleCheckout = async () => {
    if (!cart.length || !user) return;
    setCheckoutStatus("loading");
    for (const item of cart) await createOrder(user.id, item.id);
    setTimeout(async () => {
      setCheckoutStatus("success");
      setProducts(await getProducts());
      setCart([]);
    }, 1200);
  };

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur flex justify-between items-center">
        <div>
          <h2 className="font-heading text-lg tracking-wider text-white uppercase">Chợ tài nguyên VTuber</h2>
          <span className="text-[10px] text-text-muted font-bold">Mô hình Live2D, Rigging, Art, Emotes</span>
        </div>
        <button onClick={() => setShowCart(true)} className="relative p-2 text-text-muted hover:text-white bg-bg-card border border-border-dark rounded-xl cursor-pointer">
          <ShoppingBag className="w-5 h-5 text-secondary" />
          {cart.length > 0 && <span className="absolute -top-1.5 -right-1.5 bg-cta text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{cart.length}</span>}
        </button>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <div className="rounded-2xl p-5 bg-gradient-to-r from-primary/30 to-cta/30 border border-border-dark flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 font-heading text-8xl pointer-events-none select-none">STORE</div>
          <h3 className="font-heading text-base text-white tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-secondary" /> GIAN HÀNG ASSETS VTUBER
          </h3>
          <p className="text-xs text-text-muted max-w-sm leading-relaxed">Tất cả tài nguyên cam kết bản quyền, tải xuống tức thì.</p>
        </div>
        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-4">
          {products.map((p) => <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} />)}
        </div>
      </div>

      {showCart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="bg-bg-card border-2 border-border-dark p-6 rounded-2xl max-w-md w-full relative block-border shadow-none flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-border-dark pb-3">
              <h3 className="font-heading text-sm text-white tracking-wider flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-primary" /> GIỎ HÀNG</h3>
              <button onClick={() => { setShowCart(false); setCheckoutStatus("idle"); }} className="text-xs font-semibold text-text-muted hover:text-white cursor-pointer">Đóng</button>
            </div>
            {checkoutStatus === "idle" && (
              <>
                {cart.length > 0 ? (
                  <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-3 justify-between items-center p-2 rounded-xl bg-bg-dark border border-border-dark/60">
                        <img src={item.mediaUrl} alt="" className="w-10 h-10 object-cover rounded" />
                        <div className="flex-1 flex flex-col min-w-0">
                          <span className="font-bold text-xs text-white truncate">{item.title}</span>
                          <span className="text-[10px] text-text-muted">@{item.seller.username}</span>
                        </div>
                        <span className="text-xs font-bold text-cta shrink-0">{item.price.toLocaleString()} ₫</span>
                        <button onClick={() => setCart(cart.filter((c) => c.id !== item.id))} className="p-1.5 text-text-muted hover:text-cta cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-text-muted text-xs">Giỏ hàng trống!</div>
                )}
                {cart.length > 0 && (
                  <div className="border-t border-border-dark/60 pt-3 flex flex-col gap-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-text-muted font-semibold">Tổng:</span>
                      <span className="text-lg font-bold text-cta">{cart.reduce((s, i) => s + i.price, 0).toLocaleString()} ₫</span>
                    </div>
                    <button onClick={handleCheckout} className="w-full py-3 rounded-xl font-heading text-sm uppercase block-btn-primary cursor-pointer text-center">XÁC NHẬN THANH TOÁN</button>
                  </div>
                )}
              </>
            )}
            {checkoutStatus === "loading" && (
              <div className="py-12 flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-primary border-t-cta rounded-full animate-spin" />
                <span className="font-bold text-sm text-white">Đang xử lý...</span>
              </div>
            )}
            {checkoutStatus === "success" && (
              <div className="py-6 flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center text-green-400"><Check className="w-6 h-6" /></div>
                <h4 className="font-heading text-sm text-white">THANH TOÁN THÀNH CÔNG!</h4>
                <button onClick={() => { setShowCart(false); setCheckoutStatus("idle"); }} className="px-5 py-2.5 rounded-xl font-heading text-xs uppercase block-btn-primary cursor-pointer">Xác nhận</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
