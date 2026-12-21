"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Droplets, ArrowRight, ShoppingBasket, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { PRODUCTS } from '@/lib/products';

export default function WaterApp() {
  const [cart, setCart] = useState({});
  const [isLaunching, setIsLaunching] = useState(true);

  // 1. Splash Screen Timer
  useEffect(() => {
    const timer = setTimeout(() => setIsLaunching(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const updateQty = (id, delta) => {
    setCart(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const handleInputChange = (id, value) => {
    const numValue = value === "" ? 0 : parseInt(value, 10);
    if (!isNaN(numValue)) {
      setCart(prev => ({
        ...prev,
        [id]: Math.max(0, Math.min(numValue, 9999))
      }));
    }
  };

  // Calculate total number of cases selected
  const totalQuantity = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  return (
    <div className="min-h-screen bg-[#F2F6FB] overflow-x-hidden">
      <AnimatePresence>
        {isLaunching ? (
          /* --- SPLASH SCREEN --- */
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-50 bg-gradient-to-b from-[#06234F] via-[#0A4E9E] to-[#0FB9E4] flex flex-col items-center justify-center text-white"
          >
            <div className="relative">
              <span className="absolute -inset-4 rounded-[40px] border border-white/30 ripple pointer-events-none" />
              <span className="absolute -inset-4 rounded-[40px] border border-white/20 ripple-late pointer-events-none" />
              <motion.div
                animate={{ scale: [1, 1.12, 1], rotate: [0, 8, -8, 0] }}
                transition={{ repeat: Infinity, duration: 2.4 }}
                className="relative w-24 h-24 rounded-[30px] bg-white/10 backdrop-blur-xl border border-white/25 flex items-center justify-center shadow-glow"
              >
                <Droplets size={46} fill="rgba(255,255,255,.9)" className="text-white" />
              </motion.div>
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 font-display text-4xl font-extrabold tracking-tight text-gradient"
            >
              SUNRICH AQUA
            </motion.h1>
            <div className="mt-8 w-44 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-sky-300 to-cyan-200 fill-bar" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-sky-100/70">
              Loading Inventory
            </p>
          </motion.div>
        ) : (
          /* --- MAIN APP --- */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pb-36"
          >
            {/* Header */}
            <header className="relative bg-gradient-to-br from-[#0A4E9E] via-[#0B6BCB] to-[#0FB9E4] text-white px-6 pt-6 pb-10 rounded-b-[44px] shadow-brand text-center overflow-hidden">
              <Link
                href="/"
                className="absolute left-4 top-6 w-10 h-10 rounded-2xl bg-white/10 border border-white/20 backdrop-blur flex items-center justify-center text-white/80 hover:text-white transition-colors"
                aria-label="Back to home"
              >
                ←
              </Link>
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 border border-white/20 backdrop-blur mb-3">
                <Droplets size={22} />
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight">Selection Grid</h1>
              <p className="text-sky-100/80 text-xs font-semibold uppercase tracking-[0.2em] mt-1">
                Pick the cases you need
              </p>
              <svg
                className="absolute -bottom-1 left-0 w-full h-8 text-[#F2F6FB]"
                viewBox="0 0 1440 60"
                fill="currentColor"
                preserveAspectRatio="none"
              >
                <path d="M0,32 C240,56 480,8 720,24 C960,40 1200,52 1440,28 L1440,60 L0,60 Z" />
              </svg>
            </header>

            {/* Product grid */}
            <main className="p-4 grid grid-cols-2 gap-4 -mt-2">
              {PRODUCTS.map((product, idx) => {
                const qty = cart[product.id] || 0;
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    key={product.id}
                    className="relative bg-white p-4 pt-5 rounded-[28px] border border-slate-100 shadow-card flex flex-col items-center hover:shadow-xl hover:-translate-y-0.5 transition-all"
                  >
                    {/* Selected badge */}
                    <AnimatePresence>
                      {qty > 0 && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          className="absolute -top-2.5 -right-2.5 z-10 bg-brand-gradient text-white text-[11px] font-black px-3 py-1.5 rounded-full shadow-brand border-2 border-white"
                        >
                          {qty}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <div className="w-full h-28 rounded-2xl bg-gradient-to-br from-sky-50 via-blue-50 to-blue-100/80 border border-blue-100/60 flex items-center justify-center mb-3 overflow-hidden">
                      <motion.img
                        key={qty}
                        initial={{ scale: 0.94 }}
                        animate={{ scale: 1 }}
                        src={product.img}
                        className="w-20 h-24 object-contain drop-shadow-md"
                        alt={product.size}
                      />
                    </div>
                    <h3 className="font-display font-bold text-slate-800 text-sm uppercase tracking-tight">
                      {product.size}
                    </h3>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.18em] mb-3 mt-0.5">
                      Water Cases
                    </p>

                    <div className="flex items-center gap-1 bg-slate-100/80 rounded-2xl p-1 w-full border border-slate-200/70">
                      <button
                        onClick={() => updateQty(product.id, -1)}
                        aria-label={`Remove one case of ${product.size}`}
                        className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm active:bg-slate-200 transition-colors"
                      >
                        <Minus size={14} className="text-slate-600" />
                      </button>

                      <input
                        type="number"
                        value={cart[product.id] || ""}
                        onChange={(e) => handleInputChange(product.id, e.target.value)}
                        placeholder="0"
                        aria-label={`Cases of ${product.size}`}
                        className="w-full bg-transparent text-center font-display font-extrabold text-lg text-blue-700 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />

                      <button
                        onClick={() => updateQty(product.id, 1)}
                        aria-label={`Add one case of ${product.size}`}
                        className="w-9 h-9 bg-brand-gradient text-white rounded-xl flex items-center justify-center shadow-md shadow-blue-200 active:bg-blue-700 transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </main>

            {/* --- FLOATING SUMMARY BAR --- */}
            <AnimatePresence>
              {totalQuantity > 0 && (
                <motion.div
                  initial={{ y: 110, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 110, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className="fixed bottom-4 left-4 right-4 bg-white/85 backdrop-blur-xl border border-white/60 shadow-2xl shadow-blue-900/15 rounded-[26px] p-3.5 z-40"
                >
                  <div className="flex items-center justify-between gap-3">

                    {/* Left: grand total + mini chips */}
                    <div className="flex flex-col min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                        Total
                      </p>
                      <p className="font-display font-extrabold text-xl leading-tight">
                        <span className="text-gradient-brand">{totalQuantity}</span>{' '}
                        <span className="text-slate-500 text-sm font-bold">Cases</span>
                      </p>

                      <div className="flex gap-1 overflow-x-auto no-scrollbar mt-1.5">
                        {Object.entries(cart).map(([id, qty]) => qty > 0 && (
                          <div key={id} className="flex-shrink-0 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                            <span className="text-[9px] font-black text-blue-700">{id}: {qty}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: reset + review */}
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <button
                        onClick={() => setCart({})}
                        aria-label="Reset cart"
                        className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center active:scale-95 transition-all"
                      >
                        <RotateCcw size={15} />
                      </button>

                      <Link
                        href={{
                          pathname: '/checkout',
                          query: { order: JSON.stringify(cart) }
                        }}
                        className="group relative overflow-hidden bg-brand-gradient text-white px-6 py-3.5 rounded-[18px] font-display font-extrabold text-sm flex items-center gap-2 shadow-brand active:scale-95 transition-all"
                      >
                        <ShoppingBasket size={16} />
                        Review
                        <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
